<?php

namespace App\Notifications;

use App\Models\Payment;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PaymentSuccess extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Payment $payment
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Payment Successful - Order #' . $this->payment->order->order_number)
            ->greeting('Hello ' . $notifiable->name . '!')
            ->line('Your payment has been processed successfully.')
            ->line('Amount: $' . number_format($this->payment->amount, 2))
            ->line('Payment Method: ' . $this->payment->method)
            ->line('Transaction ID: ' . $this->payment->transaction_id)
            ->action('View Order', config('app.frontend_url') . '/orders/' . $this->payment->order_id)
            ->line('Thank you for your purchase!');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'payment_success',
            'payment_id' => $this->payment->id,
            'order_id' => $this->payment->order_id,
            'amount' => $this->payment->amount,
            'method' => $this->payment->method,
            'transaction_id' => $this->payment->transaction_id,
            'message' => 'Payment of $' . number_format($this->payment->amount, 2) . ' was successful.',
        ];
    }
}
