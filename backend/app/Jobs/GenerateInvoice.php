<?php

namespace App\Jobs;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class GenerateInvoice implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public function __construct(
        public int $orderId
    ) {
    }

    public function handle(): void
    {
        $order = Order::with(['user', 'items.product'])->findOrFail($this->orderId);

        try {
            // Placeholder: Generate PDF invoice
            $invoiceContent = $this->buildInvoiceContent($order);

            $filename = "invoices/invoice-{$order->order_number}.pdf";
            Storage::disk('local')->put($filename, $invoiceContent);

            $order->update(['invoice_path' => $filename]);

            Log::info('Invoice generated', [
                'order_id' => $this->orderId,
                'order_number' => $order->order_number,
                'path' => $filename,
            ]);
        } catch (\Exception $e) {
            Log::error('Invoice generation failed', [
                'order_id' => $this->orderId,
                'error' => $e->getMessage(),
            ]);

            throw $e;
        }
    }

    private function buildInvoiceContent(Order $order): string
    {
        // Placeholder: In production, use a PDF library like DomPDF or Snappy
        $lines = [];
        $lines[] = "INVOICE - {$order->order_number}";
        $lines[] = "Date: {$order->created_at->format('Y-m-d')}";
        $lines[] = "Customer: {$order->user->name}";
        $lines[] = str_repeat('-', 50);

        foreach ($order->items as $item) {
            $lines[] = "{$item->product->name} x{$item->quantity} - \${$item->subtotal}";
        }

        $lines[] = str_repeat('-', 50);
        $lines[] = "Subtotal: \${$order->subtotal}";
        $lines[] = "Shipping: \${$order->shipping_fee}";
        $lines[] = "Tax: \${$order->tax}";
        $lines[] = "Total: \${$order->total}";

        return implode("\n", $lines);
    }
}
