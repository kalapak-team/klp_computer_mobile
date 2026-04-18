import { Product, ProductVariant } from './product';

export interface CartItem {
  id: string;
  product_id: string;
  variant_id?: string;
  quantity: number;
  price: number;
  product: Product;
  variant?: ProductVariant;
}

export interface Cart {
  id: string;
  user_id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  coupon_code?: string;
  item_count: number;
}

export interface AddToCartPayload {
  product_id: string;
  variant_id?: string;
  quantity: number;
}
