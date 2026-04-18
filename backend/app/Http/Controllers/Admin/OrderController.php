<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderTracking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Order::with(['user:id,name,email', 'items', 'payment']);

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'ILIKE', "%{$search}%")
                    ->orWhereHas('user', fn($uq) => $uq->where('name', 'ILIKE', "%{$search}%")
                        ->orWhere('email', 'ILIKE', "%{$search}%"));
            });
        }

        if ($from = $request->get('from_date')) {
            $query->whereDate('created_at', '>=', $from);
        }

        if ($to = $request->get('to_date')) {
            $query->whereDate('created_at', '<=', $to);
        }

        $orders = $query->orderByDesc('created_at')
            ->paginate((int) $request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'message' => 'Orders retrieved successfully.',
            'data' => $orders,
        ], 200);
    }

    public function show(string $id): JsonResponse
    {
        $order = Order::with(['user', 'items.product', 'trackings', 'payment', 'address', 'coupon'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Order details retrieved.',
            'data' => $order,
        ], 200);
    }

    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|string|in:pending,confirmed,processing,shipped,delivered,cancelled',
            'note' => 'nullable|string|max:500',
        ]);

        $order = Order::findOrFail($id);

        $order->update(['status' => $validated['status']]);

        // Update timestamps
        $timestampMap = [
            'confirmed' => 'confirmed_at',
            'shipped' => 'shipped_at',
            'delivered' => 'delivered_at',
        ];

        if (isset($timestampMap[$validated['status']])) {
            $order->update([$timestampMap[$validated['status']] => now()]);
        }

        // Add tracking record
        OrderTracking::create([
            'order_id' => $order->id,
            'status' => $validated['status'],
            'description' => $validated['note'] ?? "Order status updated to {$validated['status']}.",
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Order status updated.',
            'data' => $order->fresh()->load('trackings'),
        ], 200);
    }

    public function export(Request $request): JsonResponse
    {
        $query = Order::with(['user:id,name,email', 'items']);

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        if ($from = $request->get('from_date')) {
            $query->whereDate('created_at', '>=', $from);
        }

        if ($to = $request->get('to_date')) {
            $query->whereDate('created_at', '<=', $to);
        }

        $orders = $query->orderByDesc('created_at')->get();

        $exportData = $orders->map(fn($order) => [
            'order_number' => $order->order_number,
            'customer' => $order->user->name ?? 'N/A',
            'email' => $order->user->email ?? 'N/A',
            'status' => $order->status,
            'subtotal' => $order->subtotal,
            'discount' => $order->discount_amount,
            'shipping' => $order->shipping_fee,
            'tax' => $order->tax_amount,
            'total' => $order->total,
            'payment_method' => $order->payment_method,
            'payment_status' => $order->payment_status,
            'created_at' => $order->created_at->toDateTimeString(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Orders exported.',
            'data' => $exportData,
        ], 200);
    }
}
