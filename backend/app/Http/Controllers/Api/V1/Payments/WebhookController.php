<?php

namespace App\Http\Controllers\Api\V1\Payments;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public function handle(Request $request): JsonResponse
    {
        $payload = $request->all();

        Log::info('Payment webhook received', ['payload' => $payload]);

        // Verify webhook signature
        $signature = $request->header('X-Webhook-Signature');

        if (!$this->verifySignature($payload, $signature)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid webhook signature.',
                'data' => null,
            ], 403);
        }

        $transactionId = $payload['transaction_id'] ?? null;

        if (!$transactionId) {
            return response()->json([
                'success' => false,
                'message' => 'Transaction ID is required.',
                'data' => null,
            ], 422);
        }

        $payment = Payment::where('transaction_id', $transactionId)->first();

        if (!$payment) {
            return response()->json([
                'success' => false,
                'message' => 'Payment not found.',
                'data' => null,
            ], 404);
        }

        $status = $payload['status'] ?? 'unknown';

        if ($status === 'success' || $status === 'completed') {
            $payment->update([
                'status' => 'completed',
                'paid_at' => now(),
                'gateway_response' => $payload,
            ]);
            $payment->order->update(['payment_status' => 'paid']);
        } elseif ($status === 'failed') {
            $payment->update([
                'status' => 'failed',
                'gateway_response' => $payload,
            ]);
            $payment->order->update(['payment_status' => 'failed']);
        }

        return response()->json([
            'success' => true,
            'message' => 'Webhook processed successfully.',
            'data' => null,
        ], 200);
    }

    protected function verifySignature(array $payload, ?string $signature): bool
    {
        if (!$signature) {
            return false;
        }

        $secret = config('services.payment.webhook_secret', '');
        $expectedSignature = hash_hmac('sha256', json_encode($payload), $secret);

        return hash_equals($expectedSignature, $signature);
    }
}
