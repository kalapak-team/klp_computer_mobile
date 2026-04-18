<?php

namespace App\Notifications;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OrderShipped extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Order $order
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $mail = (new MailMessage)
            ->subject('Order Shipped - #' . $this->order->order_number)
            ->greeting('Hello ' . $notifiable->name . '!')
            ->line('Great news! Your order #' . $this->order->order_number . ' has been shipped.');

        if ($this->order->tracking_number) {
            $mail->line('Tracking Number: ' . $this->order->tracking_number);
        }

        if ($this->order->shipping_carrier) {
            $mail->line('Carrier: ' . $this->order->shipping_carrier);
        }

        return $mail
            ->action('Track Order', config('app.frontend_url') . '/orders/' . $this->order->id . '/tracking')
            ->line('Thank you for shopping with KLP Computer!');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'order_shipped',
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'tracking_number' => $this->order->tracking_number,
            'shipping_carrier' => $this->order->shipping_carrier,
            'message' => "Your order #{$this->order->order_number} has been shipped!",
        ];
    }
}
