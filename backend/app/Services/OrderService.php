<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderTracking;
use App\Repositories\Interfaces\OrderRepositoryInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderService
{
    protected OrderRepositoryInterface $orderRepository;
    protected CartService $cartService;
    protected InventoryService $inventoryService;
    protected CouponService $couponService;

    public function __construct(
        OrderRepositoryInterface $orderRepository,
        CartService $cartService,
        InventoryService $inventoryService,
        CouponService $couponService
    ) {
        $this->orderRepository = $orderRepository;
        $this->cartService = $cartService;
        $this->inventoryService = $inventoryService;
        $this->couponService = $couponService;
    }

    public function placeOrder(string $userId, array $data): Order
    {
        return DB::transaction(function () use ($userId, $data) {
            $cart = $this->cartService->getCart($userId);

            if ($cart->items->isEmpty()) {
                throw new \Exception('Cart is empty.');
            }

            // Validate stock for all items
            foreach ($cart->items as $item) {
                if (!$this->inventoryService->checkStock($item->product_id, $item->variant_id, $item->quantity)) {
                    throw new \Exception("Insufficient stock for product: {$item->product->name}");
                }
            }

            // Calculate totals
            $subtotal = 0;
            foreach ($cart->items as $item) {
                $subtotal += $item->price * $item->quantity;
            }

            $discount = 0;
            $couponId = null;

            if (!empty($data['coupon_code'])) {
                $coupon = $this->couponService->validate($data['coupon_code'], $userId, $subtotal);
                $discount = $this->couponService->apply($data['coupon_code'], $subtotal);
                $couponId = $coupon->id;
            }

            $shippingFee = $data['shipping_fee'] ?? 0;
            $taxAmount = round(($subtotal - $discount) * 0.10, 2); // 10% tax
            $total = $subtotal - $discount + $shippingFee + $taxAmount;

            // Create order
            $order = $this->orderRepository->create([
                'order_number' => 'KLP-' . strtoupper(Str::random(8)),
                'user_id' => $userId,
                'address_id' => $data['address_id'],
                'coupon_id' => $couponId,
                'status' => 'pending',
                'subtotal' => $subtotal,
                'discount_amount' => $discount,
                'shipping_fee' => $shippingFee,
                'tax_amount' => $taxAmount,
                'total' => $total,
                'payment_method' => $data['payment_method'],
                'payment_status' => 'pending',
                'notes' => $data['notes'] ?? null,
            ]);

            // Create order items & decrement inventory
            foreach ($cart->items as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'variant_id' => $item->variant_id,
                    'product_name' => $item->product->name,
                    'variant_name' => $item->variant?->name,
                    'product_image' => $item->product->thumbnail,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->price,
                    'subtotal' => $item->price * $item->quantity,
                ]);

                $this->inventoryService->reserveStock($item->product_id, $item->variant_id, $item->quantity);
            }

            // Mark coupon as used
            if ($couponId) {
                $this->couponService->markUsed($couponId, $userId, $order->id);
            }

            // Add tracking
            OrderTracking::create([
                'order_id' => $order->id,
                'status' => 'pending',
                'description' => 'Order placed successfully.',
            ]);

            // Clear cart
            $this->cartService->clearCart($userId);

            // Dispatch event
            event(new \App\Events\OrderPlaced($order));

            return $order->load(['items.product', 'payment', 'address']);
        });
    }

    public function cancelOrder(string $orderId, string $userId, ?string $reason = null): Order
    {
        $order = $this->orderRepository->findById($orderId);

        if ($order->user_id !== $userId) {
            throw new \Exception('Unauthorized action.');
        }

        if (!in_array($order->status, ['pending', 'processing'])) {
            throw new \Exception('Order cannot be cancelled at this stage.');
        }

        $order->update([
            'status' => 'cancelled',
            'cancelled_reason' => $reason,
        ]);

        // Release reserved stock
        foreach ($order->items as $item) {
            $this->inventoryService->releaseStock($item->product_id, $item->variant_id, $item->quantity);
        }

        OrderTracking::create([
            'order_id' => $order->id,
            'status' => 'cancelled',
            'description' => 'Order cancelled. Reason: ' . ($reason ?? 'N/A'),
        ]);

        return $order->fresh();
    }

    public function updateOrderStatus(string $orderId, string $status): Order
    {
        $order = $this->orderRepository->updateStatus($orderId, $status);

        OrderTracking::create([
            'order_id' => $order->id,
            'status' => $status,
            'description' => "Order status updated to {$status}.",
        ]);

        return $order;
    }

    public function getOrdersByUser(string $userId, array $filters = [], int $perPage = 15)
    {
        return $this->orderRepository->getByUser($userId, $filters, $perPage);
    }
}
