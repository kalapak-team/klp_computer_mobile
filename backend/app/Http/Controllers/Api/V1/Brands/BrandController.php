<?php

namespace App\Http\Controllers\Api\V1\Brands;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BrandController extends Controller
{
    public function index(): JsonResponse
    {
        $brands = Brand::active()
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Brands retrieved successfully.',
            'data' => $brands,
        ], 200);
    }

    public function show(string $slug, Request $request): JsonResponse
    {
        $brand = Brand::where('slug', $slug)->active()->first();

        if (!$brand) {
            return response()->json([
                'success' => false,
                'message' => 'Brand not found.',
                'data' => null,
            ], 404);
        }

        $products = $brand->products()
            ->where('status', 'active')
            ->with(['images', 'category'])
            ->paginate((int) $request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'message' => 'Brand with products retrieved.',
            'data' => [
                'brand' => $brand,
                'products' => $products,
            ],
        ], 200);
    }
}
