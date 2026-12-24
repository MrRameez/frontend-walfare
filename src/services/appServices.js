import apiClient from './apiClient.js';
import { unwrapApiData } from '../utils/formatters.js';

export const receiverService = {
  async getDashboard() {
    const res = await apiClient.get('/receiver/dashboard');
    return unwrapApiData(res);
  },
  async getDonations(params = {}) {
    const res = await apiClient.get('/receiver/donations', { params });
    const data = unwrapApiData(res);
    return Array.isArray(data) ? data : data?.donations || [];
  },
  async createRequest(payload) {
    const res = await apiClient.post('/receiver/requests', payload);
    return unwrapApiData(res);
  },
  async getMyRequests() {
    const res = await apiClient.get('/receiver/requests');
    const data = unwrapApiData(res);
    return Array.isArray(data) ? data : data?.requests || [];
  },
  async cancelRequest(id) {
    const res = await apiClient.put(`/receiver/requests/${id}/cancel`);
    return unwrapApiData(res);
  },
  async submitReview(payload) {
    const res = await apiClient.post('/reviews', payload);
    return unwrapApiData(res);
  },
};

export const aiService = {
  async getRecommendations(payload) {
    const res = await apiClient.post('/ai/recommendations', payload);
    return unwrapApiData(res);
  },
  async sendChat(payload) {
    const res = await apiClient.post('/ai/chat', payload);
    return unwrapApiData(res);
  },
};

export const notificationService = {
  async getNotifications() {
    const res = await apiClient.get('/notifications');
    const data = unwrapApiData(res);
    if (Array.isArray(data)) {
      return { notifications: data, unreadCount: data.filter((n) => !n.isRead).length };
    }
    return {
      notifications: data?.notifications || [],
      unreadCount:
        typeof data?.unreadCount === 'number'
          ? data.unreadCount
          : (data?.notifications || []).filter((n) => !n.isRead).length,
    };
  },
  async markRead(id) {
    const res = await apiClient.put(`/notifications/${id}/read`);
    return unwrapApiData(res);
  },
};

export const adminService = {
  async getDashboard() {
    const res = await apiClient.get('/admin/dashboard');
    return unwrapApiData(res);
  },
  async getUsers(params = {}) {
    const res = await apiClient.get('/admin/users', { params });
    const data = unwrapApiData(res);
    return Array.isArray(data) ? data : data?.users || [];
  },
  async blockUser(id) {
    const res = await apiClient.put(`/admin/users/${id}/block`);
    return unwrapApiData(res);
  },
  async unblockUser(id) {
    const res = await apiClient.put(`/admin/users/${id}/unblock`);
    return unwrapApiData(res);
  },
  async getDonations() {
    const res = await apiClient.get('/admin/donations');
    const data = unwrapApiData(res);
    return Array.isArray(data) ? data : data?.donations || [];
  },
  async getRequests() {
    const res = await apiClient.get('/admin/requests');
    const data = unwrapApiData(res);
    return Array.isArray(data) ? data : data?.requests || [];
  },
  async getAnalytics() {
    const res = await apiClient.get('/admin/analytics');
    return unwrapApiData(res);
  },
};
