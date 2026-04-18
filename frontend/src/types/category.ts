export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  icon?: string;
  parent_id?: string;
  parent?: Category;
  children?: Category[];
  product_count?: number;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}
