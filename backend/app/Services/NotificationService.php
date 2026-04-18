<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Support\Facades\Http;

class NotificationService
{
    public function send(string $userId, string $title, string $body, array $data = []): Notification
    {
        $notification = Notification::create([
            'user_id' => $userId,
            'type' => $data['type'] ?? 'general',
            'title' => $title,
            'body' => $body,
            'data' => $data,
            'is_read' => false,
        ]);

        // Send push notification
        $user = User::find($userId);
        if ($user && $user->fcm_token) {
            $this->sendPush($user->fcm_token, $title, $body, $data);
        }

        return $notification;
    }

    public function sendToAll(string $title, string $body, array $data = []): int
    {
        $users = User::whereNotNull('fcm_token')
            ->where('is_active', true)
            ->get();

        $count = 0;

        foreach ($users as $user) {
            Notification::create([
                'user_id' => $user->id,
                'type' => $data['type'] ?? 'general',
                'title' => $title,
                'body' => $body,
                'data' => $data,
                'is_read' => false,
            ]);

            if ($user->fcm_token) {
                $this->sendPush($user->fcm_token, $title, $body, $data);
            }

            $count++;
        }

        return $count;
    }

    public function markAsRead(string $notificationId): Notification
    {
        $notification = Notification::findOrFail($notificationId);
        $notification->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return $notification;
    }

    public function markAllRead(string $userId): int
    {
        return Notification::where('user_id', $userId)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
    }

    public function getUserNotifications(string $userId, int $perPage = 20)
    {
        return Notification::where('user_id', $userId)
            ->orderByDesc('created_at')
            ->paginate($perPage);
    }

    protected function sendPush(string $fcmToken, string $title, string $body, array $data = []): void
    {
        $serverKey = config('services.fcm.server_key');

        if (!$serverKey) {
            return;
        }

        try {
            Http::withHeaders([
                'Authorization' => 'key=' . $serverKey,
                'Content-Type' => 'application/json',
            ])->post('https://fcm.googleapis.com/fcm/send', [
                        'to' => $fcmToken,
                        'notification' => [
                            'title' => $title,
                            'body' => $body,
                            'sound' => 'default',
                        ],
                        'data' => $data,
                    ]);
        } catch (\Exception $e) {
            \Log::error('FCM Push Error: ' . $e->getMessage());
        }
    }
}
