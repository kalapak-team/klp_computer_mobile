import { createAsyncThunk } from '@reduxjs/toolkit';
import client from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';
import { Product } from '../../types/product';

export const fetchWishlist = createAsyncThunk<Product[]>(
  'wishlist/fetchWishlist',
  async (_, { rejectWithValue }) => {
    try {
      const response = await client.get(ENDPOINTS.WISHLIST);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch wishlist.',
      );
    }
  },
);

export const toggleWishlistItem = createAsyncThunk<
  { productId: string; added: boolean; product?: Product },
  string
>(
  'wishlist/toggleWishlistItem',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await client.post(`${ENDPOINTS.WISHLIST}/${productId}/toggle`);
      const { added, product } = response.data.data;
      return { productId, added, product };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to toggle wishlist item.',
      );
    }
  },
);

export const removeWishlistItem = createAsyncThunk<string, string>(
  'wishlist/removeWishlistItem',
  async (id, { rejectWithValue }) => {
    try {
      await client.delete(`${ENDPOINTS.WISHLIST}/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to remove wishlist item.',
      );
    }
  },
);
