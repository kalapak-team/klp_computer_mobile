<?php

namespace App\Services;

use App\Models\Inventory;
use App\Models\InventoryLog;
use App\Models\Product;

class InventoryService
{
    public function checkStock(string $productId, ?string $variantId, int $quantity): bool
    {
        $inventory = Inventory::where('product_id', $productId)
            ->where('variant_id', $variantId)
            ->first();

        if (!$inventory) {
            return false;
        }

        return ($inventory->quantity - $inventory->reserved_quantity) >= $quantity;
    }

    public function reserveStock(string $productId, ?string $variantId, int $quantity): void
    {
        $inventory = Inventory::where('product_id', $productId)
            ->where('variant_id', $variantId)
            ->firstOrFail();

        $available = $inventory->quantity - $inventory->reserved_quantity;

        if ($available < $quantity) {
            throw new \Exception('Insufficient stock to reserve.');
        }

        $inventory->increment('reserved_quantity', $quantity);

        InventoryLog::create([
            'inventory_id' => $inventory->id,
            'type' => 'reserve',
            'quantity' => $quantity,
            'reason' => 'Stock reserved for order.',
        ]);
    }

    public function releaseStock(string $productId, ?string $variantId, int $quantity): void
    {
        $inventory = Inventory::where('product_id', $productId)
            ->where('variant_id', $variantId)
            ->first();

        if (!$inventory) {
            return;
        }

        $inventory->decrement('reserved_quantity', min($quantity, $inventory->reserved_quantity));

        InventoryLog::create([
            'inventory_id' => $inventory->id,
            'type' => 'release',
            'quantity' => $quantity,
            'reason' => 'Stock released (order cancelled).',
        ]);
    }

    public function adjustStock(int $inventoryId, int $quantity, string $type, string $reason): Inventory
    {
        $inventory = Inventory::findOrFail($inventoryId);

        if ($type === 'add') {
            $inventory->increment('quantity', $quantity);
        } elseif ($type === 'subtract') {
            if ($inventory->quantity < $quantity) {
                throw new \Exception('Cannot subtract more than available stock.');
            }
            $inventory->decrement('quantity', $quantity);
        } elseif ($type === 'set') {
            $inventory->update(['quantity' => $quantity]);
        }

        InventoryLog::create([
            'inventory_id' => $inventory->id,
            'type' => $type,
            'quantity' => $quantity,
            'reason' => $reason,
        ]);

        return $inventory->fresh();
    }

    public function getLowStockProducts(int $perPage = 15)
    {
        return Inventory::with(['product', 'variant'])
            ->whereColumn('quantity', '<=', 'low_stock_threshold')
            ->orderBy('quantity')
            ->paginate($perPage);
    }
}
