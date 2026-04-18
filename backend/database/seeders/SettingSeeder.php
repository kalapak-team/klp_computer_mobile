<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['key' => 'site_name', 'value' => 'KLP Computer', 'group' => 'general'],
            ['key' => 'site_description', 'value' => 'Your trusted computer and electronics store in Cambodia', 'group' => 'general'],
            ['key' => 'contact_email', 'value' => 'info@klpcomputer.com', 'group' => 'contact'],
            ['key' => 'contact_phone', 'value' => '+855 12 345 678', 'group' => 'contact'],
            ['key' => 'address', 'value' => 'Phnom Penh, Cambodia', 'group' => 'contact'],
            ['key' => 'currency', 'value' => 'USD', 'group' => 'commerce'],
            ['key' => 'tax_rate', 'value' => '0', 'group' => 'commerce'],
            ['key' => 'shipping_fee', 'value' => '2.50', 'group' => 'commerce'],
            ['key' => 'free_shipping_min', 'value' => '50.00', 'group' => 'commerce'],
        ];

        foreach ($settings as $setting) {
            Setting::updateOrCreate(['key' => $setting['key']], $setting);
        }
    }
}
