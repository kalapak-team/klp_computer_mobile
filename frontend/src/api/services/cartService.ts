import client from '../client';
import { ENDPOINTS } from '../endpoints';
import { AddToCartPayload } from '../../types/cart';

export const cartService = {
  getCart: () =>
    client.get(ENDPOINTS.CART),

  addToCart: (payload: AddToCartPayload) =>
    client.post(ENDPOINTS.CART, payload),

  updateCartItem: (itemId: string, quantity: number) =>
    client.put(`${ENDPOINTS.CART}/${itemId}`, { quantity }),

  removeCartItem: (itemId: string) =>
    client.delete(`${ENDPOINTS.CART}/${itemId}`),

  clearCart: () =>
    client.delete(ENDPOINTS.CART),
};
