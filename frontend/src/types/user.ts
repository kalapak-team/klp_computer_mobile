export interface Address {
  id: string;
  user_id: string;
  label?: string;
  name: string;
  phone: string;
  address_line: string;
  city: string;
  state?: string;
  postal_code?: string;
  country: string;
  is_default: boolean;
  created_at: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  gender?: 'male' | 'female' | 'other';
  date_of_birth?: string;
  is_verified: boolean;
  locale: string;
  addresses: Address[];
  created_at: string;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  gender?: 'male' | 'female' | 'other';
  date_of_birth?: string;
}
