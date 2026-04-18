<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    protected ReportService $reportService;

    public function __construct(ReportService $reportService)
    {
        $this->reportService = $reportService;
    }

    public function sales(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'from' => 'nullable|date',
            'to' => 'nullable|date|after_or_equal:from',
        ]);

        $report = $this->reportService->getSalesReport($validated);

        return response()->json([
            'success' => true,
            'message' => 'Sales report generated.',
            'data' => $report,
        ], 200);
    }

    public function products(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'from' => 'nullable|date',
            'to' => 'nullable|date|after_or_equal:from',
        ]);

        $report = $this->reportService->getProductReport($validated);

        return response()->json([
            'success' => true,
            'message' => 'Product report generated.',
            'data' => $report,
        ], 200);
    }

    public function customers(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'from' => 'nullable|date',
            'to' => 'nullable|date|after_or_equal:from',
        ]);

        $report = $this->reportService->getCustomerReport($validated);

        return response()->json([
            'success' => true,
            'message' => 'Customer report generated.',
            'data' => $report,
        ], 200);
    }

    public function export(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => 'required|in:sales,products,customers',
            'from' => 'nullable|date',
            'to' => 'nullable|date|after_or_equal:from',
        ]);

        $dateRange = [
            'from' => $validated['from'] ?? null,
            'to' => $validated['to'] ?? null,
        ];

        $data = match ($validated['type']) {
            'sales' => $this->reportService->getSalesReport($dateRange),
            'products' => $this->reportService->getProductReport($dateRange),
            'customers' => $this->reportService->getCustomerReport($dateRange),
        };

        return response()->json([
            'success' => true,
            'message' => 'Report exported.',
            'data' => $data,
        ], 200);
    }
}
