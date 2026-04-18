<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use Illuminate\Support\Str;

class PaymentService
{
    public function processPayment(string $orderId, string $method, array $data = []): Payment
    {
        $order = Order::findOrFail($orderId);

        $payment = Payment::create([
            'order_id' => $order->id,
            'method' => $method,
            'amount' => $order->total,
            'currency' => 'USD',
            'status' => 'pending',
            'transaction_id' => $data['transaction_id'] ?? 'TXN-' . strtoupper(Str::random(12)),
            'gateway_response' => $data['gateway_response'] ?? null,
        ]);

        // For COD, mark as pending; for online payments, process
        if ($method === 'cod') {
            $payment->update(['status' => 'pending']);
        } elseif (!empty($data['transaction_id'])) {
            $payment->update([
                'status' => 'completed',
                'paid_at' => now(),
            ]);

            $order->update(['payment_status' => 'paid']);
        }

        return $payment;
    }

    public function verifyPayment(string $transactionId): Payment
    {
        $payment = Payment::where('transaction_id', $transactionId)->firstOrFail();

        // In production, verify with payment gateway API
        $payment->update([
            'status' => 'completed',
            'paid_at' => now(),
        ]);

        $payment->order->update(['payment_status' => 'paid']);

        return $payment->fresh();
    }

    public function refundPayment(string $paymentId): Payment
    {
        $payment = Payment::findOrFail($paymentId);

        if ($payment->status !== 'completed') {
            throw new \Exception('Only completed payments can be refunded.');
        }

        // In production, process refund via payment gateway
        $payment->update([
            'status' => 'refunded',
        ]);

        $payment->order->update(['payment_status' => 'refunded']);

        return $payment->fresh();
    }
}
