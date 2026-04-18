export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt_text?: string;
  is_primary: boolean;
  sort_order: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  name: string;
  sku: string;
  price: number;
  sale_price?: number;
  stock: number;
  attributes: Record<string, string>;
  is_active: boolean;
}

export interface ProductSpecification {
  id: string;
  product_id: string;
  key: string;
  value: string;
  group?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description?: string;
  sku: string;
  price: number;
  sale_price?: number;
  cost_price?: number;
  stock: number;
  category_id: string;
  brand_id?: string;
  category_name?: string;
  brand_name?: string;
  images: ProductImage[];
  variants: ProductVariant[];
  specifications: ProductSpecification[];
  tags?: string[];
  average_rating: number;
  review_count: number;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductFilter {
  category_id?: string;
  brand_id?: string;
  min_price?: number;
  max_price?: number;
  search?: string;
  sort_by?: 'price_asc' | 'price_desc' | 'newest' | 'popular' | 'rating';
  is_featured?: boolean;
  page?: number;
  per_page?: number;
}
