import client from '../client';
import { ENDPOINTS } from '../endpoints';
import { PlaceOrderPayload } from '../../types/order';

export const orderService = {
  getOrders: (filters?: { status?: string; page?: number }) =>
    client.get(ENDPOINTS.ORDERS, { params: filters }),

  getOrderById: (id: string) =>
    client.get(`${ENDPOINTS.ORDERS}/${id}`),

  placeOrder: (data: PlaceOrderPayload) =>
    client.post(ENDPOINTS.ORDERS, data),

  cancelOrder: (id: string, reason?: string) =>
    client.put(`${ENDPOINTS.ORDERS}/${id}/cancel`, { reason }),

  getOrderTracking: (id: string) =>
    client.get(`${ENDPOINTS.ORDERS}/${id}/tracking`),
};
