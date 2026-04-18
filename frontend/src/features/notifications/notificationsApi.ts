import { createAsyncThunk } from '@reduxjs/toolkit';
import { notificationService } from '../../api/services/notificationService';
import { Notification } from '../../types/notification';

export const fetchNotifications = createAsyncThunk<Notification[]>(
  'notifications/fetchNotifications',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationService.getNotifications();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch notifications.',
      );
    }
  },
);

export const markNotificationRead = createAsyncThunk<string, string>(
  'notifications/markNotificationRead',
  async (id, { rejectWithValue }) => {
    try {
      await notificationService.markAsRead(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to mark notification as read.',
      );
    }
  },
);

export const markAllNotificationsRead = createAsyncThunk<void>(
  'notifications/markAllNotificationsRead',
  async (_, { rejectWithValue }) => {
    try {
      await notificationService.markAllRead();
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to mark all as read.',
      );
    }
  },
);

export const fetchUnreadCount = createAsyncThunk<number>(
  'notifications/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationService.getUnreadCount();
      return response.data.data.count;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch unread count.',
      );
    }
  },
);
