<?php

namespace App\Http\Controllers\Api\V1\Payments;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    protected PaymentService $paymentService;

    public function __construct(PaymentService $paymentService)
    {
        $this->paymentService = $paymentService;
    }

    public function process(Request $request, string $orderId): JsonResponse
    {
        $validated = $request->validate([
            'method' => 'required|string|in:cod,bank_transfer,credit_card',
            'transaction_id' => 'nullable|string',
            'gateway_response' => 'nullable|array',
        ]);

        $order = Order::where('id', $orderId)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Order not found.',
                'data' => null,
            ], 404);
        }

        try {
            $payment = $this->paymentService->processPayment(
                $orderId,
                $validated['method'],
                $validated
            );

            return response()->json([
                'success' => true,
                'message' => 'Payment processed successfully.',
                'data' => $payment,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'data' => null,
            ], 422);
        }
    }

    public function status(Request $request, string $orderId): JsonResponse
    {
        $order = Order::where('id', $orderId)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Order not found.',
                'data' => null,
            ], 404);
        }

        $payment = Payment::where('order_id', $orderId)->first();

        return response()->json([
            'success' => true,
            'message' => 'Payment status retrieved.',
            'data' => $payment,
        ], 200);
    }
}
