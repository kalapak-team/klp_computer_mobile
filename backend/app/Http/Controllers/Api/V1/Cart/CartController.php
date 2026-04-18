<?php

namespace App\Http\Controllers\Api\V1\Cart;

use App\Http\Controllers\Controller;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    protected CartService $cartService;

    public function __construct(CartService $cartService)
    {
        $this->cartService = $cartService;
    }

    public function index(Request $request): JsonResponse
    {
        $cart = $this->cartService->getCart($request->user()->id);

        return response()->json([
            'success' => true,
            'message' => 'Cart retrieved successfully.',
            'data' => $cart,
        ], 200);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => 'required|string|exists:products,id',
            'variant_id' => 'nullable|string|exists:product_variants,id',
            'quantity' => 'required|integer|min:1',
        ]);

        try {
            $cartItem = $this->cartService->addToCart(
                $request->user()->id,
                $validated['product_id'],
                $validated['variant_id'] ?? null,
                $validated['quantity']
            );

            return response()->json([
                'success' => true,
                'message' => 'Item added to cart.',
                'data' => $cartItem,
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'data' => null,
            ], 422);
        }
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        try {
            $cartItem = $this->cartService->updateCartItem($id, $validated['quantity']);

            return response()->json([
                'success' => true,
                'message' => 'Cart item updated.',
                'data' => $cartItem,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'data' => null,
            ], 422);
        }
    }

    public function destroy(string $id): JsonResponse
    {
        try {
            $this->cartService->removeCartItem($id);

            return response()->json([
                'success' => true,
                'message' => 'Item removed from cart.',
                'data' => null,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'data' => null,
            ], 422);
        }
    }

    public function clear(Request $request): JsonResponse
    {
        $this->cartService->clearCart($request->user()->id);

        return response()->json([
            'success' => true,
            'message' => 'Cart cleared.',
            'data' => null,
        ], 200);
    }
}
