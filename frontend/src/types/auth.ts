export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  gender?: 'male' | 'female' | 'other';
  date_of_birth?: string;
  is_active: boolean;
  is_verified: boolean;
  locale: string;
  role: string;
  created_at: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  fcm_token?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone?: string;
  password: string;
  password_confirmation: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface OtpPayload {
  email: string;
  otp: string;
}
