export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  OtpVerify: { email: string };
  ResetPassword: { email: string; otp: string };
};

export type MainTabParamList = {
  HomeTab: undefined;
  ShopTab: undefined;
  CartTab: undefined;
  OrdersTab: undefined;
  ProfileTab: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  Search: undefined;
  Notification: undefined;
  ProductDetail: { slug: string };
};

export type ShopStackParamList = {
  CategoryList: undefined;
  Category: { id: number; name: string };
  BrandList: undefined;
  Brand: { id: number; name: string };
  ProductList: { categoryId?: number; brandId?: number; title?: string };
  ProductDetail: { slug: string };
  ProductImages: { images: string[]; initialIndex?: number };
  Reviews: { productId: string };
  WriteReview: { productId: string; orderId?: string };
};

export type CartStackParamList = {
  Cart: undefined;
  Checkout: undefined;
  AddressSelect: undefined;
  AddAddress: undefined;
  Payment: { orderId: string };
  OrderConfirm: { orderId: string };
  Coupon: undefined;
};

export type OrdersStackParamList = {
  OrderList: undefined;
  OrderDetail: { id: string };
  OrderTracking: { id: string };
};

export type ProfileStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
  AddressList: undefined;
  AddAddress: { address?: any };
  ChangePassword: undefined;
  Wishlist: undefined;
  Language: undefined;
  Theme: undefined;
  Help: undefined;
  About: undefined;
  Privacy: undefined;
};
