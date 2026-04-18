import { createAsyncThunk } from '@reduxjs/toolkit';
import { authService } from '../../api/services/authService';
import { LoginPayload, RegisterPayload, User } from '../../types/auth';
import { saveToken, getToken, removeToken } from '../../utils/storage';

interface AuthResult {
  user: User;
  token: string;
}

export const loginUser = createAsyncThunk<AuthResult, LoginPayload>(
  'auth/loginUser',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await authService.login(payload);
      const { user, token } = response.data.data;
      await saveToken(token);
      return { user, token };
    } catch (error: any) {
      const message =
        error.response?.data?.message || 'Login failed. Please try again.';
      return rejectWithValue(message);
    }
  },
);

export const registerUser = createAsyncThunk<AuthResult, RegisterPayload>(
  'auth/registerUser',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await authService.register(payload);
      const { user, token } = response.data.data;
      await saveToken(token);
      return { user, token };
    } catch (error: any) {
      const message =
        error.response?.data?.message || 'Registration failed. Please try again.';
      return rejectWithValue(message);
    }
  },
);

export const loadUser = createAsyncThunk<AuthResult>(
  'auth/loadUser',
  async (_, { rejectWithValue }) => {
    try {
      const token = await getToken();
      if (!token) {
        return rejectWithValue('No token found');
      }
      const response = await authService.getMe();
      const user = response.data.data as User;
      return { user, token };
    } catch (error: any) {
      await removeToken();
      const message =
        error.response?.data?.message || 'Failed to load user.';
      return rejectWithValue(message);
    }
  },
);

export const logoutUser = createAsyncThunk<void>(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
      await removeToken();
    } catch (error: any) {
      await removeToken();
      const message =
        error.response?.data?.message || 'Logout failed.';
      return rejectWithValue(message);
    }
  },
);
