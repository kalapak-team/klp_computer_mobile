<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ReportReady extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $reportType,
        public string $filePath
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'report_ready',
            'report_type' => $this->reportType,
            'file_path' => $this->filePath,
            'message' => "Your {$this->reportType} report is ready for download.",
        ];
    }
}
