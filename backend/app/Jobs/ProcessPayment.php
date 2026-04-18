<?php

namespace App\Jobs;

use App\Services\PaymentService;
use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ProcessPayment implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $backoff = 60;

    public function __construct(
        public int $orderId,
        public string $method,
        public array $paymentData
    ) {
    }

    public function handle(PaymentService $paymentService): void
    {
        $order = Order::findOrFail($this->orderId);

        try {
            $paymentService->processPayment($order, $this->method, $this->paymentData);
        } catch (\Exception $e) {
            Log::error('Payment processing failed', [
                'order_id' => $this->orderId,
                'method' => $this->method,
                'error' => $e->getMessage(),
            ]);

            throw $e;
        }
    }

    public function failed(\Throwable $exception): void
    {
        Log::critical('Payment job permanently failed', [
            'order_id' => $this->orderId,
            'method' => $this->method,
            'error' => $exception->getMessage(),
        ]);

        $order = Order::find($this->orderId);
        if ($order) {
            $order->update(['payment_status' => 'failed']);
        }
    }
}
