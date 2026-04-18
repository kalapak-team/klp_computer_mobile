<?php

namespace App\Console\Commands;

use App\Events\LowStockAlert;
use App\Models\Inventory;
use Illuminate\Console\Command;

class SendLowStockAlertCommand extends Command
{
    protected $signature = 'inventory:check-low-stock';
    protected $description = 'Check inventory and dispatch alerts for products below threshold';

    public function handle(): int
    {
        $threshold = config('klp.inventory.low_stock_threshold', 5);

        $this->info("Checking for products with stock below {$threshold}...");

        $lowStockItems = Inventory::with('product')
            ->where('quantity', '<=', $threshold)
            ->where('quantity', '>', 0)
            ->get();

        if ($lowStockItems->isEmpty()) {
            $this->info('No low stock items found.');
            return Command::SUCCESS;
        }

        foreach ($lowStockItems as $inventory) {
            if ($inventory->product) {
                LowStockAlert::dispatch($inventory->product, $inventory->quantity);
                $this->warn("Low stock: {$inventory->product->name} ({$inventory->quantity} remaining)");
            }
        }

        $this->info("Dispatched {$lowStockItems->count()} low stock alerts.");

        return Command::SUCCESS;
    }
}
