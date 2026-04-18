<?php

namespace Database\Seeders;

use App\Models\PaymentMethod;
use Illuminate\Database\Seeder;

class PaymentMethodSeeder extends Seeder
{
    public function run(): void
    {
        $methods = [
            [
                'name' => 'Cash on Delivery',
                'code' => 'cod',
                'description' => 'Pay when you receive your order',
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'name' => 'ABA Bank',
                'code' => 'aba',
                'description' => 'Pay via ABA Bank transfer or KHQR',
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'name' => 'Wing',
                'code' => 'wing',
                'description' => 'Pay via Wing mobile money',
                'is_active' => true,
                'sort_order' => 3,
            ],
            [
                'name' => 'Credit Card',
                'code' => 'credit_card',
                'description' => 'Pay with Visa or Mastercard',
                'is_active' => true,
                'sort_order' => 4,
            ],
        ];

        foreach ($methods as $method) {
            PaymentMethod::updateOrCreate(['code' => $method['code']], $method);
        }
    }
}
