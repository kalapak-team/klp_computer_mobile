<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReviewController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Review::with(['user:id,name,email', 'product:id,name,slug,thumbnail']);

        if ($request->has('is_approved')) {
            $query->where('is_approved', $request->boolean('is_approved'));
        }

        if ($request->get('status') === 'pending') {
            $query->where('is_approved', false);
        }

        $reviews = $query->orderByDesc('created_at')
            ->paginate((int) $request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'message' => 'Reviews retrieved successfully.',
            'data' => $reviews,
        ], 200);
    }

    public function approve(string $id): JsonResponse
    {
        $review = Review::findOrFail($id);
        $review->update(['is_approved' => true]);

        // Update product rating
        $this->updateProductRating($review->product_id);

        return response()->json([
            'success' => true,
            'message' => 'Review approved.',
            'data' => $review->fresh(),
        ], 200);
    }

    public function reject(string $id): JsonResponse
    {
        $review = Review::findOrFail($id);
        $review->update(['is_approved' => false]);

        // Update product rating
        $this->updateProductRating($review->product_id);

        return response()->json([
            'success' => true,
            'message' => 'Review rejected.',
            'data' => $review->fresh(),
        ], 200);
    }

    public function destroy(string $id): JsonResponse
    {
        $review = Review::findOrFail($id);
        $productId = $review->product_id;

        $review->delete();

        // Update product rating
        $this->updateProductRating($productId);

        return response()->json([
            'success' => true,
            'message' => 'Review deleted.',
            'data' => null,
        ], 200);
    }

    protected function updateProductRating(string $productId): void
    {
        $stats = Review::where('product_id', $productId)
            ->where('is_approved', true)
            ->selectRaw('AVG(rating) as avg_rating, COUNT(*) as count')
            ->first();

        Product::where('id', $productId)->update([
            'rating_avg' => round($stats->avg_rating ?? 0, 2),
            'rating_count' => $stats->count ?? 0,
        ]);
    }
}
