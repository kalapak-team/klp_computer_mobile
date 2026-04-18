import { createAsyncThunk } from '@reduxjs/toolkit';
import { cartService } from '../../api/services/cartService';
import { Cart, AddToCartPayload } from '../../types/cart';

export const fetchCart = createAsyncThunk<Cart>(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await cartService.getCart();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch cart.',
      );
    }
  },
);

export const addToCart = createAsyncThunk<Cart, AddToCartPayload>(
  'cart/addToCart',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await cartService.addToCart(payload);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to add item to cart.',
      );
    }
  },
);

export const updateCartItem = createAsyncThunk<
  Cart,
  { id: string; quantity: number }
>(
  'cart/updateCartItem',
  async ({ id, quantity }, { rejectWithValue }) => {
    try {
      const response = await cartService.updateCartItem(id, quantity);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update cart item.',
      );
    }
  },
);

export const removeCartItem = createAsyncThunk<Cart, string>(
  'cart/removeCartItem',
  async (id, { rejectWithValue }) => {
    try {
      const response = await cartService.removeCartItem(id);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to remove cart item.',
      );
    }
  },
);

export const clearCartItems = createAsyncThunk<void>(
  'cart/clearCartItems',
  async (_, { rejectWithValue }) => {
    try {
      await cartService.clearCart();
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to clear cart.',
      );
    }
  },
);

export const syncCart = createAsyncThunk<Cart>(
  'cart/syncCart',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { cart: { items: any[] } };
      // Post each local item to server to sync
      for (const item of state.cart.items) {
        await cartService.addToCart({
          product_id: item.product_id,
          variant_id: item.variant_id,
          quantity: item.quantity,
        });
      }
      // Fetch the merged cart from server
      const response = await cartService.getCart();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to sync cart.',
      );
    }
  },
);
