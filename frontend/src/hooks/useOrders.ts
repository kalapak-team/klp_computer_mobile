import { useState, useCallback } from 'react';
import { Order } from '../types/order';
import { orderService } from '../api/services/orderService';

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async (filters?: { status?: string; page?: number }) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await orderService.getOrders(filters);
      setOrders(response.data.data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load orders';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getOrderById = useCallback(async (id: string): Promise<Order | null> => {
    try {
      const response = await orderService.getOrderById(id);
      return response.data.data;
    } catch {
      return null;
    }
  }, []);

  return {
    orders,
    isLoading,
    error,
    fetchOrders,
    getOrderById,
  };
};
