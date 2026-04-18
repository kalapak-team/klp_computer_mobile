import { createAsyncThunk } from '@reduxjs/toolkit';
import { orderService } from '../../api/services/orderService';
import { Order, OrderTracking, PlaceOrderPayload } from '../../types/order';

export const fetchOrders = createAsyncThunk<
  Order[],
  { status?: string; page?: number } | undefined
>(
  'orders/fetchOrders',
  async (filters, { rejectWithValue }) => {
    try {
      const response = await orderService.getOrders(filters);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch orders.',
      );
    }
  },
);

export const fetchOrderById = createAsyncThunk<Order, string>(
  'orders/fetchOrderById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await orderService.getOrderById(id);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch order.',
      );
    }
  },
);

export const placeOrder = createAsyncThunk<Order, PlaceOrderPayload>(
  'orders/placeOrder',
  async (data, { rejectWithValue }) => {
    try {
      const response = await orderService.placeOrder(data);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to place order.',
      );
    }
  },
);

export const cancelOrder = createAsyncThunk<
  Order,
  { id: string; reason?: string }
>(
  'orders/cancelOrder',
  async ({ id, reason }, { rejectWithValue }) => {
    try {
      const response = await orderService.cancelOrder(id, reason);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to cancel order.',
      );
    }
  },
);

export const fetchOrderTracking = createAsyncThunk<OrderTracking[], string>(
  'orders/fetchOrderTracking',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await orderService.getOrderTracking(orderId);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch order tracking.',
      );
    }
  },
);
