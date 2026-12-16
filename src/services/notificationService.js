import { apiClient } from './apiClient';

/**
 * Notifications API service backed by MongoDB & Socket.IO.
 */
export const notificationService = {
  async getMyNotifications() {
    const { data } = await apiClient.get('/notifications');
    return data.notifications || [];
  },

  async markAllRead() {
    await apiClient.patch('/notifications/read-all');
  },

  async markOneRead(id) {
    await apiClient.patch(`/notifications/${id}/read`);
  },
};
