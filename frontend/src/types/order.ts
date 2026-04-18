import { Product, ProductVariant } from './product';

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id?: string;
  product_name: string;
  product_image?: string;
  variant_name?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  product?: Product;
  variant?: ProductVariant;
}

export interface OrderTracking {
  id: string;
  order_id: string;
  status: string;
  description?: string;
  location?: string;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  status: string;
  payment_status: string;
  payment_method: string;
  subtotal: number;
  discount: number;
  shipping_fee: number;
  tax: number;
  total: number;
  coupon_code?: string;
  note?: string;
  shipping_address: {
    name: string;
    phone: string;
    address_line: string;
    city: string;
    state?: string;
    postal_code?: string;
    country: string;
  };
  items: OrderItem[];
  tracking: OrderTracking[];
  created_at: string;
  updated_at: string;
}

export interface PlaceOrderPayload {
  address_id: string;
  payment_method: string;
  coupon_code?: string;
  note?: string;
}
