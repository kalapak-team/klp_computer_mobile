<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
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

    public function index(Request $request): JsonResponse
    {
        $query = Payment::with(['order:id,order_number,user_id', 'order.user:id,name,email']);

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        if ($method = $request->get('method')) {
            $query->where('method', $method);
        }

        $payments = $query->orderByDesc('created_at')
            ->paginate((int) $request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'message' => 'Payments retrieved successfully.',
            'data' => $payments,
        ], 200);
    }

    public function show(string $id): JsonResponse
    {
        $payment = Payment::with(['order.user', 'order.items'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Payment details retrieved.',
            'data' => $payment,
        ], 200);
    }

    public function refund(string $id): JsonResponse
    {
        try {
            $payment = $this->paymentService->refundPayment($id);

            return response()->json([
                'success' => true,
                'message' => 'Payment refunded successfully.',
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
}
