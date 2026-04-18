import { createAsyncThunk } from '@reduxjs/toolkit';
import { authService } from '../../api/services/authService';
import { userService } from '../../api/services/userService';
import { User } from '../../types/auth';
import { Address, UpdateProfilePayload } from '../../types/user';

export const fetchProfile = createAsyncThunk<User>(
  'user/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.getMe();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch profile.',
      );
    }
  },
);

export const updateProfile = createAsyncThunk<User, UpdateProfilePayload>(
  'user/updateProfile',
  async (data, { rejectWithValue }) => {
    try {
      const response = await userService.updateProfile(data);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update profile.',
      );
    }
  },
);

export const changePassword = createAsyncThunk<
  void,
  { current_password: string; password: string; password_confirmation: string }
>(
  'user/changePassword',
  async (data, { rejectWithValue }) => {
    try {
      await userService.changePassword(data);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to change password.',
      );
    }
  },
);

export const uploadAvatar = createAsyncThunk<string, FormData>(
  'user/uploadAvatar',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await userService.uploadAvatar(formData);
      return response.data.data.avatar;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to upload avatar.',
      );
    }
  },
);

export const fetchAddresses = createAsyncThunk<Address[]>(
  'user/fetchAddresses',
  async (_, { rejectWithValue }) => {
    try {
      const response = await userService.getAddresses();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch addresses.',
      );
    }
  },
);

export const addAddress = createAsyncThunk<Address, Record<string, unknown>>(
  'user/addAddress',
  async (data, { rejectWithValue }) => {
    try {
      const response = await userService.addAddress(data);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to add address.',
      );
    }
  },
);

export const updateAddress = createAsyncThunk<
  Address,
  { id: string; data: Record<string, unknown> }
>(
  'user/updateAddress',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await userService.updateAddress(id, data);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update address.',
      );
    }
  },
);

export const deleteAddress = createAsyncThunk<string, string>(
  'user/deleteAddress',
  async (id, { rejectWithValue }) => {
    try {
      await userService.deleteAddress(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to delete address.',
      );
    }
  },
);

export const setDefaultAddress = createAsyncThunk<string, string>(
  'user/setDefaultAddress',
  async (id, { rejectWithValue }) => {
    try {
      await userService.setDefaultAddress(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to set default address.',
      );
    }
  },
);
