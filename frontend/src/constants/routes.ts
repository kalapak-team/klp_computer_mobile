export const ROUTES = {
  // Auth
  SPLASH: 'Splash',
  ONBOARDING: 'Onboarding',
  LOGIN: 'Login',
  REGISTER: 'Register',
  FORGOT_PASSWORD: 'ForgotPassword',
  RESET_PASSWORD: 'ResetPassword',
  VERIFY_OTP: 'VerifyOtp',

  // Main Tabs
  MAIN_TABS: 'MainTabs',
  HOME: 'Home',
  CATEGORIES: 'Categories',
  CART: 'Cart',
  WISHLIST: 'Wishlist',
  PROFILE: 'Profile',

  // Product
  PRODUCT_LIST: 'ProductList',
  PRODUCT_DETAIL: 'ProductDetail',
  SEARCH: 'Search',

  // Order
  CHECKOUT: 'Checkout',
  ORDER_LIST: 'OrderList',
  ORDER_DETAIL: 'OrderDetail',
  ORDER_TRACKING: 'OrderTracking',

  // Profile
  EDIT_PROFILE: 'EditProfile',
  ADDRESS_LIST: 'AddressList',
  ADD_ADDRESS: 'AddAddress',
  EDIT_ADDRESS: 'EditAddress',
  CHANGE_PASSWORD: 'ChangePassword',
  SETTINGS: 'Settings',
  NOTIFICATIONS: 'Notifications',

  // Others
  BRAND_PRODUCTS: 'BrandProducts',
  CATEGORY_PRODUCTS: 'CategoryProducts',
  REVIEW_LIST: 'ReviewList',
  WRITE_REVIEW: 'WriteReview',
  ABOUT: 'About',
  PRIVACY: 'Privacy',
  HELP: 'Help',
} as const;

export type RouteName = (typeof ROUTES)[keyof typeof ROUTES];
