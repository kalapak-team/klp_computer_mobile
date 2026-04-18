<?php

namespace App\Console\Commands;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class GenerateSitemapCommand extends Command
{
    protected $signature = 'sitemap:generate';
    protected $description = 'Generate sitemap XML from products and categories';

    public function handle(): int
    {
        $this->info('Generating sitemap...');

        $xml = '<?xml version="1.0" encoding="UTF-8"?>' . PHP_EOL;
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . PHP_EOL;

        // Homepage
        $xml .= $this->buildUrl(config('app.frontend_url'), now()->toDateString(), 'daily', '1.0');

        // Categories
        $categories = Category::where('is_active', true)->get();
        foreach ($categories as $category) {
            $xml .= $this->buildUrl(
                config('app.frontend_url') . '/categories/' . $category->slug,
                $category->updated_at->toDateString(),
                'weekly',
                '0.8'
            );
        }

        // Products
        $products = Product::where('is_active', true)->get();
        foreach ($products as $product) {
            $xml .= $this->buildUrl(
                config('app.frontend_url') . '/products/' . $product->slug,
                $product->updated_at->toDateString(),
                'daily',
                '0.9'
            );
        }

        $xml .= '</urlset>';

        Storage::disk('public')->put('sitemap.xml', $xml);

        $this->info('Sitemap generated with ' . ($categories->count() + $products->count() + 1) . ' URLs.');

        return Command::SUCCESS;
    }

    private function buildUrl(string $loc, string $lastmod, string $changefreq, string $priority): string
    {
        return "  <url>\n"
            . "    <loc>{$loc}</loc>\n"
            . "    <lastmod>{$lastmod}</lastmod>\n"
            . "    <changefreq>{$changefreq}</changefreq>\n"
            . "    <priority>{$priority}</priority>\n"
            . "  </url>\n";
    }
}
