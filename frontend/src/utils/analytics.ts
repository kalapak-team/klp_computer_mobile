export const trackEvent = (
  eventName: string,
  params?: Record<string, unknown>,
): void => {
  if (__DEV__) {
    console.log('[Analytics] Event:', eventName, params);
  }
  // TODO: Integrate with Firebase Analytics or similar
};

export const trackScreen = (screenName: string): void => {
  if (__DEV__) {
    console.log('[Analytics] Screen:', screenName);
  }
  // TODO: Integrate with Firebase Analytics or similar
};

export const trackPurchase = (
  orderId: string,
  total: number,
  currency: string = 'USD',
): void => {
  trackEvent('purchase', { order_id: orderId, value: total, currency });
};

export const trackAddToCart = (
  productId: string,
  productName: string,
  price: number,
): void => {
  trackEvent('add_to_cart', {
    product_id: productId,
    product_name: productName,
    price,
  });
};

export const trackSearch = (query: string): void => {
  trackEvent('search', { search_term: query });
};
