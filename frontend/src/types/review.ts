export interface Review {
  id: string;
  user_id: string;
  product_id: string;
  order_id?: string;
  rating: number;
  comment?: string;
  images?: string[];
  user_name: string;
  user_avatar?: string;
  is_verified_purchase: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateReviewPayload {
  product_id: string;
  order_id?: string;
  rating: number;
  comment?: string;
  images?: string[];
}
