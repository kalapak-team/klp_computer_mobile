<?php

namespace App\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CartResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $items = $this->whenLoaded('items', function () {
            return $this->items->map(fn($item) => [
                'id' => $item->id,
                'product' => new ProductResource($item->product),
                'variant' => $item->variant ? [
                    'id' => $item->variant->id,
                    'name' => $item->variant->name,
                    'sku' => $item->variant->sku,
                    'price' => $item->variant->price,
                    'attributes' => $item->variant->attributes,
                ] : null,
                'quantity' => $item->quantity,
                'price' => $item->price,
                'subtotal' => $item->price * $item->quantity,
            ]);
        }, []);

        $itemsCollection = is_array($items) ? collect($items) : $items;

        return [
            'id' => $this->id,
            'items' => $items,
            'items_count' => $itemsCollection->count(),
            'total' => $itemsCollection->sum('subtotal'),
        ];
    }
}
