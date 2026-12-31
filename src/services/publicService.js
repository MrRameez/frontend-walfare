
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

    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.reviews)) {
      return data.reviews;
    }

    return [];
  },

  async submitContact(payload) {
    const res = await apiClient.post('/contact', payload);
    return res.data;
  },

  async getDonations(params = {}) {
    const res = await apiClient.get('/donations', { params });
    const data = unwrapApiData(res);

    if (Array.isArray(data)) {
      return data;
    }

    // The public donations API returns { items, pagination, filters }.
    if (Array.isArray(data?.items)) {
      return data.items;
    }

    // Keep compatibility with older response formats.
    if (Array.isArray(data?.donations)) {
      return data.donations;
    }

    return [];
  },

  async getDonationById(id) {
    const res = await apiClient.get(`/donations/${id}`);
    const data = unwrapApiData(res);

    return data?.donation || data;
  },
};
