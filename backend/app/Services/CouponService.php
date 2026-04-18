<?php

namespace App\Services;

use App\Models\Coupon;
use App\Models\CouponUsage;

class CouponService
{
    public function validate(string $code, string $userId, float $orderTotal): Coupon
    {
        $coupon = Coupon::where('code', $code)->first();

        if (!$coupon) {
            throw new \Exception('Coupon not found.');
        }

        if (!$coupon->is_active) {
            throw new \Exception('Coupon is inactive.');
        }

        if ($coupon->starts_at && $coupon->starts_at->isFuture()) {
            throw new \Exception('Coupon is not yet valid.');
        }

        if ($coupon->expires_at && $coupon->expires_at->isPast()) {
            throw new \Exception('Coupon has expired.');
        }

        if ($coupon->usage_limit && $coupon->usage_count >= $coupon->usage_limit) {
            throw new \Exception('Coupon usage limit reached.');
        }

        if ($coupon->user_usage_limit) {
            $userUsageCount = CouponUsage::where('coupon_id', $coupon->id)
                ->where('user_id', $userId)
                ->count();

            if ($userUsageCount >= $coupon->user_usage_limit) {
                throw new \Exception('You have already used this coupon the maximum number of times.');
            }
        }

        if ($coupon->min_order_amount && $orderTotal < $coupon->min_order_amount) {
            throw new \Exception("Minimum order amount is \${$coupon->min_order_amount}.");
        }

        return $coupon;
    }

    public function apply(string $code, float $orderTotal): float
    {
        $coupon = Coupon::where('code', $code)->firstOrFail();

        $discount = 0;

        if ($coupon->type === 'percentage') {
            $discount = ($orderTotal * $coupon->value) / 100;
        } elseif ($coupon->type === 'fixed') {
            $discount = $coupon->value;
        }

        // Cap at max discount amount
        if ($coupon->max_discount_amount && $discount > $coupon->max_discount_amount) {
            $discount = $coupon->max_discount_amount;
        }

        // Discount cannot exceed order total
        if ($discount > $orderTotal) {
            $discount = $orderTotal;
        }

        return round($discount, 2);
    }

    public function markUsed(int $couponId, string $userId, string $orderId): void
    {
        CouponUsage::create([
            'coupon_id' => $couponId,
            'user_id' => $userId,
            'order_id' => $orderId,
        ]);

        Coupon::where('id', $couponId)->increment('usage_count');
    }
}
