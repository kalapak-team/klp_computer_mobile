export const API_BASE_URL = 'http://localhost:8080/api/v1';

export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_OTP: '/auth/verify-otp',
  },
  PRODUCTS: '/products',
  PRODUCTS_FEATURED: '/products/featured',
  PRODUCTS_NEW_ARRIVALS: '/products/new-arrivals',
  CATEGORIES: '/categories',
  BRANDS: '/brands',
  BANNERS: '/banners',
  SEARCH: '/search',
  CART: '/cart',
  WISHLIST: '/wishlist',
  ORDERS: '/orders',
  ADDRESSES: '/addresses',
  PROFILE: '/profile',
  NOTIFICATIONS: '/notifications',
  REVIEWS: '/reviews',
};
