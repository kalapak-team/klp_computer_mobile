<?php

namespace App\Http\Controllers\Api\V1\Wishlist;

use App\Http\Controllers\Controller;
use App\Models\Wishlist;
use App\Models\WishlistItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $wishlist = Wishlist::with(['items.product.images'])
            ->firstOrCreate(['user_id' => $request->user()->id]);

        return response()->json([
            'success' => true,
            'message' => 'Wishlist retrieved successfully.',
            'data' => $wishlist,
        ], 200);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => 'required|string|exists:products,id',
        ]);

        $wishlist = Wishlist::firstOrCreate(['user_id' => $request->user()->id]);

        $existing = WishlistItem::where('wishlist_id', $wishlist->id)
            ->where('product_id', $validated['product_id'])
            ->first();

        if ($existing) {
            $existing->delete();

            return response()->json([
                'success' => true,
                'message' => 'Product removed from wishlist.',
                'data' => null,
            ], 200);
        }

        $item = WishlistItem::create([
            'wishlist_id' => $wishlist->id,
            'product_id' => $validated['product_id'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Product added to wishlist.',
            'data' => $item,
        ], 201);
    }

    public function destroy(string $id): JsonResponse
    {
        $item = WishlistItem::findOrFail($id);
        $item->delete();

        return response()->json([
            'success' => true,
            'message' => 'Product removed from wishlist.',
            'data' => null,
        ], 200);
    }
}
