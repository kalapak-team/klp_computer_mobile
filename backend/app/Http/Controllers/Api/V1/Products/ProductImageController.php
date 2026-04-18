<?php

namespace App\Http\Controllers\Api\V1\Products;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductImage;
use App\Services\UploadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductImageController extends Controller
{
    protected UploadService $uploadService;

    public function __construct(UploadService $uploadService)
    {
        $this->uploadService = $uploadService;
    }

    public function store(Request $request, string $productId): JsonResponse
    {
        $request->validate([
            'images' => 'required|array|min:1',
            'images.*' => 'required|image|mimes:jpeg,png,jpg,webp|max:5120',
        ]);

        $product = Product::findOrFail($productId);
        $uploadedImages = [];

        foreach ($request->file('images') as $index => $image) {
            $path = $this->uploadService->uploadImage($image, 'products');

            $uploadedImages[] = ProductImage::create([
                'product_id' => $product->id,
                'image_path' => $path,
                'sort_order' => $product->images()->count() + $index,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Images uploaded successfully.',
            'data' => $uploadedImages,
        ], 201);
    }

    public function destroy(string $id): JsonResponse
    {
        $image = ProductImage::findOrFail($id);

        $this->uploadService->deleteImage($image->image_path);
        $image->delete();

        return response()->json([
            'success' => true,
            'message' => 'Image deleted successfully.',
            'data' => null,
        ], 200);
    }
}
