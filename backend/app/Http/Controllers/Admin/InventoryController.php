<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Inventory;
use App\Models\InventoryLog;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InventoryController extends Controller
{
    protected InventoryService $inventoryService;

    public function __construct(InventoryService $inventoryService)
    {
        $this->inventoryService = $inventoryService;
    }

    public function index(Request $request): JsonResponse
    {
        $query = Inventory::with(['product:id,name,sku,thumbnail', 'variant:id,name,sku']);

        if ($search = $request->get('search')) {
            $query->whereHas('product', fn($q) => $q->where('name', 'ILIKE', "%{$search}%")
                ->orWhere('sku', 'ILIKE', "%{$search}%"));
        }

        if ($request->boolean('low_stock')) {
            $query->whereRaw('quantity - reserved_quantity <= 10');
        }

        $inventory = $query->orderByDesc('updated_at')
            ->paginate((int) $request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'message' => 'Inventory retrieved successfully.',
            'data' => $inventory,
        ], 200);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:0',
            'type' => 'required|string|in:add,subtract,set',
            'reason' => 'required|string|max:255',
        ]);

        try {
            $inventory = $this->inventoryService->adjustStock(
                $id,
                $validated['quantity'],
                $validated['type'],
                $validated['reason']
            );

            return response()->json([
                'success' => true,
                'message' => 'Inventory updated successfully.',
                'data' => $inventory,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'data' => null,
            ], 422);
        }
    }

    public function adjustmentHistory(Request $request, int $id): JsonResponse
    {
        $logs = InventoryLog::where('inventory_id', $id)
            ->orderByDesc('created_at')
            ->paginate((int) $request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'message' => 'Adjustment history retrieved.',
            'data' => $logs,
        ], 200);
    }

    public function lowStockAlerts(): JsonResponse
    {
        $lowStock = Inventory::with(['product:id,name,sku,thumbnail'])
            ->whereRaw('quantity - reserved_quantity <= 10')
            ->orderByRaw('quantity - reserved_quantity ASC')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Low stock alerts retrieved.',
            'data' => $lowStock,
        ], 200);
    }
}
