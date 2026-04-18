<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Inventory;
use Illuminate\Support\Facades\DB;

class CartService
{
    public function getCart(string $userId)
    {
        $cart = Cart::with(['items.product.images', 'items.variant', 'coupon'])
            ->firstOrCreate(['user_id' => $userId]);

        return $cart;
    }

    public function addToCart(string $userId, string $productId, ?string $variantId, int $quantity = 1)
    {
        $cart = Cart::firstOrCreate(['user_id' => $userId]);

        // Check stock availability
        $inventory = Inventory::where('product_id', $productId)
            ->where('variant_id', $variantId)
            ->first();

        if (!$inventory || ($inventory->quantity - $inventory->reserved_quantity) < $quantity) {
            throw new \Exception('Insufficient stock available.');
        }

        // Check if item already exists in cart
        $cartItem = CartItem::where('cart_id', $cart->id)
            ->where('product_id', $productId)
            ->where('variant_id', $variantId)
            ->first();

        if ($cartItem) {
            $newQuantity = $cartItem->quantity + $quantity;

            if (($inventory->quantity - $inventory->reserved_quantity) < $newQuantity) {
                throw new \Exception('Insufficient stock available.');
            }

            $cartItem->update(['quantity' => $newQuantity]);
        } else {
            $price = $variantId
                ? \App\Models\ProductVariant::findOrFail($variantId)->price
                : \App\Models\Product::findOrFail($productId)->price;

            $cartItem = CartItem::create([
                'cart_id' => $cart->id,
                'product_id' => $productId,
                'variant_id' => $variantId,
                'quantity' => $quantity,
                'price' => $price,
            ]);
        }

        return $cart->fresh(['items.product.images', 'items.variant']);
    }

    public function updateCartItem(int $itemId, int $quantity)
    {
        $cartItem = CartItem::findOrFail($itemId);

        // Check stock
        $inventory = Inventory::where('product_id', $cartItem->product_id)
            ->where('variant_id', $cartItem->variant_id)
            ->first();

        if (!$inventory || ($inventory->quantity - $inventory->reserved_quantity) < $quantity) {
            throw new \Exception('Insufficient stock available.');
        }

        $cartItem->update(['quantity' => $quantity]);

        return $cartItem->cart->fresh(['items.product.images', 'items.variant']);
    }

    public function removeCartItem(int $itemId)
    {
        $cartItem = CartItem::findOrFail($itemId);
        $cart = $cartItem->cart;
        $cartItem->delete();

        return $cart->fresh(['items.product.images', 'items.variant']);
    }

    public function clearCart(string $userId)
    {
        $cart = Cart::where('user_id', $userId)->first();

        if ($cart) {
            $cart->items()->delete();
            $cart->update(['coupon_id' => null]);
        }

        return $cart;
    }

    public function getCartTotal(string $userId): array
    {
        $cart = $this->getCart($userId);
        $subtotal = 0;

        foreach ($cart->items as $item) {
            $subtotal += $item->price * $item->quantity;
        }

        $discount = 0;
        if ($cart->coupon) {
            $couponService = app(CouponService::class);
            $discount = $couponService->apply($cart->coupon->code, $subtotal);
        }

        return [
            'subtotal' => round($subtotal, 2),
            'discount' => round($discount, 2),
            'total' => round($subtotal - $discount, 2),
            'item_count' => $cart->items->sum('quantity'),
        ];
    }
}
