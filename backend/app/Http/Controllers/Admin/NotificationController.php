<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    protected NotificationService $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    public function send(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'user_id' => 'nullable|string|exists:users,id',
            'title' => 'required|string|max:255',
            'body' => 'required|string|max:1000',
            'type' => 'nullable|string|max:50',
            'send_to_all' => 'boolean',
        ]);

        $data = ['type' => $validated['type'] ?? 'general'];

        if (!empty($validated['send_to_all'])) {
            $count = $this->notificationService->sendToAll(
                $validated['title'],
                $validated['body'],
                $data
            );

            return response()->json([
                'success' => true,
                'message' => "Notification sent to {$count} users.",
                'data' => ['recipients_count' => $count],
            ], 200);
        }

        if (empty($validated['user_id'])) {
            return response()->json([
                'success' => false,
                'message' => 'Please provide user_id or set send_to_all to true.',
                'data' => null,
            ], 422);
        }

        $notification = $this->notificationService->send(
            $validated['user_id'],
            $validated['title'],
            $validated['body'],
            $data
        );

        return response()->json([
            'success' => true,
            'message' => 'Notification sent successfully.',
            'data' => $notification,
        ], 200);
    }

    public function index(Request $request): JsonResponse
    {
        $notifications = Notification::with('user:id,name,email')
            ->orderByDesc('created_at')
            ->paginate((int) $request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'message' => 'Notifications retrieved successfully.',
            'data' => $notifications,
        ], 200);
    }
}
