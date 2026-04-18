<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class WelcomeNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public User $user
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Welcome to KLP Computer!')
            ->greeting('Hello ' . $this->user->name . '!')
            ->line('Welcome to KLP Computer! We\'re excited to have you on board.')
            ->line('Explore our wide range of computers, accessories, and tech products.')
            ->action('Start Shopping', config('app.frontend_url'))
            ->line('If you have any questions, feel free to contact our support team.')
            ->salutation('Best regards, KLP Computer Team');
    }
}
