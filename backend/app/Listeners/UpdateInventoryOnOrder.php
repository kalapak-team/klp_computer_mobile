<?php

namespace App\Listeners;

use App\Events\OrderPlaced;
use App\Models\Inventory;
use App\Models\InventoryLog;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\DB;

class UpdateInventoryOnOrder implements ShouldQueue
{
    use InteractsWithQueue;

    public function __construct()
    {
        //
    }

    public function handle(OrderPlaced $event): void
    {
        $order = $event->order;

        DB::transaction(function () use ($order) {
            foreach ($order->items as $item) {
                $inventory = Inventory::where('product_id', $item->product_id)->first();

                if ($inventory) {
                    $previousQuantity = $inventory->quantity;
                    $inventory->decrement('quantity', $item->quantity);
                    $inventory->increment('reserved', $item->quantity);

                    InventoryLog::create([
                        'product_id' => $item->product_id,
                        'type' => 'reserved',
                        'quantity' => -$item->quantity,
                        'previous_quantity' => $previousQuantity,
                        'new_quantity' => $inventory->fresh()->quantity,
                        'reference_type' => 'order',
                        'reference_id' => $order->id,
                        'note' => "Reserved for order #{$order->order_number}",
                    ]);
                }
            }
        });
    }
}
