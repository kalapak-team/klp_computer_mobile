import client from '../client';
import { ENDPOINTS } from '../endpoints';

export const notificationService = {
  getNotifications: (page: number = 1) =>
    client.get(ENDPOINTS.NOTIFICATIONS, { params: { page } }),

  markAsRead: (id: string) =>
    client.put(`${ENDPOINTS.NOTIFICATIONS}/${id}/read`),

  markAllRead: () =>
    client.put(`${ENDPOINTS.NOTIFICATIONS}/read-all`),

  getUnreadCount: () =>
    client.get(`${ENDPOINTS.NOTIFICATIONS}/unread-count`),
};
