<?php

namespace App\Listeners;

use App\Events\OrderStatusUpdated;
use App\Jobs\SendPushNotification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;

class SendOrderStatusNotification implements ShouldQueue
{
    use InteractsWithQueue;

    public function __construct()
    {
        //
    }

    public function handle(OrderStatusUpdated $event): void
    {
        $order = $event->order;
        $user = $order->user;

        $statusMessages = [
            'confirmed' => 'Your order has been confirmed.',
            'processing' => 'Your order is being processed.',
            'shipped' => 'Your order has been shipped!',
            'delivered' => 'Your order has been delivered.',
            'cancelled' => 'Your order has been cancelled.',
        ];

        $title = 'Order #' . $order->order_number . ' Update';
        $body = $statusMessages[$order->status] ?? "Your order status changed to {$order->status}.";

        SendPushNotification::dispatch(
            $user->id,
            $title,
            $body,
            [
                'type' => 'order_status',
                'order_id' => $order->id,
                'status' => $order->status,
            ]
        );
    }
}
