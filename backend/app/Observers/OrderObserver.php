<?php

namespace App\Observers;

use App\Events\OrderStatusUpdated;
use App\Models\Order;
use App\Models\OrderTracking;
use Carbon\Carbon;

class OrderObserver
{
    public function creating(Order $order): void
    {
        if (empty($order->order_number)) {
            $date = Carbon::now()->format('Ymd');
            $prefix = config('klp.order.prefix', 'KLP');

            $lastOrder = Order::where('order_number', 'like', "{$prefix}-{$date}-%")
                ->orderBy('order_number', 'desc')
                ->first();

            if ($lastOrder) {
                $lastNumber = (int) substr($lastOrder->order_number, -4);
                $nextNumber = str_pad($lastNumber + 1, 4, '0', STR_PAD_LEFT);
            } else {
                $nextNumber = '0001';
            }

            $order->order_number = "{$prefix}-{$date}-{$nextNumber}";
        }
    }

    public function updated(Order $order): void
    {
        if ($order->isDirty('status')) {
            $previousStatus = $order->getOriginal('status');

            // Create tracking entry
            OrderTracking::create([
                'order_id' => $order->id,
                'status' => $order->status,
                'description' => $this->getStatusDescription($order->status),
                'created_at' => now(),
            ]);

            // Dispatch event
            OrderStatusUpdated::dispatch($order, $previousStatus);
        }
    }

    private function getStatusDescription(string $status): string
    {
        return match ($status) {
            'pending' => 'Order has been placed and is awaiting confirmation.',
            'confirmed' => 'Order has been confirmed.',
            'processing' => 'Order is being processed and prepared.',
            'shipped' => 'Order has been shipped.',
            'delivered' => 'Order has been delivered.',
            'cancelled' => 'Order has been cancelled.',
            'refunded' => 'Order has been refunded.',
            default => "Order status changed to {$status}.",
        };
    }
}
