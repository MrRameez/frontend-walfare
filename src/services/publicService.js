import apiClient from './apiClient.js';
import { unwrapApiData } from '../utils/formatters.js';

export const publicService = {
  async getStats() {
    const res = await apiClient.get('/public/stats');
    return unwrapApiData(res);
  },
  async getReviews() {
    const res = await apiClient.get('/public/reviews');
    const data = unwrapApiData(res);
    return Array.isArray(data) ? data : data?.reviews || [];
  },
  async submitContact(payload) {
    const res = await apiClient.post('/contact', payload);
    return res.data;
  },
  async getDonations(params = {}) {
    const res = await apiClient.get('/donations', { params });
    const data = unwrapApiData(res);
    return Array.isArray(data) ? data : data?.donations || [];
  },
  async getDonationById(id) {
    const res = await apiClient.get(`/donations/${id}`);
    const data = unwrapApiData(res);
    return data?.donation || data;
  },
};
