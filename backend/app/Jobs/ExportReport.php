<?php

namespace App\Jobs;

use App\Models\User;
use App\Notifications\ReportReady;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class ExportReport implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $timeout = 300;

    public function __construct(
        public string $reportType,
        public array $filters,
        public int $userId
    ) {
    }

    public function handle(): void
    {
        try {
            $data = $this->generateReportData();
            $csv = $this->convertToCsv($data);

            $filename = "reports/{$this->reportType}-" . now()->format('Y-m-d-His') . '.csv';
            Storage::disk('local')->put($filename, $csv);

            $user = User::find($this->userId);
            if ($user) {
                $user->notify(new ReportReady($this->reportType, $filename));
            }

            Log::info('Report exported', [
                'type' => $this->reportType,
                'user_id' => $this->userId,
                'path' => $filename,
            ]);
        } catch (\Exception $e) {
            Log::error('Report export failed', [
                'type' => $this->reportType,
                'user_id' => $this->userId,
                'error' => $e->getMessage(),
            ]);

            throw $e;
        }
    }

    private function generateReportData(): array
    {
        // Placeholder: Generate report data based on type and filters
        return match ($this->reportType) {
            'sales' => $this->getSalesData(),
            'products' => $this->getProductsData(),
            'customers' => $this->getCustomersData(),
            default => [],
        };
    }

    private function getSalesData(): array
    {
        return [
            ['Date', 'Order Number', 'Customer', 'Total', 'Status'],
        ];
    }

    private function getProductsData(): array
    {
        return [
            ['Product', 'SKU', 'Price', 'Stock', 'Sold'],
        ];
    }

    private function getCustomersData(): array
    {
        return [
            ['Name', 'Email', 'Orders', 'Total Spent', 'Joined'],
        ];
    }

    private function convertToCsv(array $data): string
    {
        $output = fopen('php://temp', 'r+');

        foreach ($data as $row) {
            fputcsv($output, $row);
        }

        rewind($output);
        $csv = stream_get_contents($output);
        fclose($output);

        return $csv;
    }
}
