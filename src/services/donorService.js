import apiClient from './apiClient.js';
import { unwrapApiData } from '../utils/formatters.js';

export const donorService = {
  async getDashboard() {
    const res = await apiClient.get('/donor/dashboard');
    return unwrapApiData(res);
  },
  async getDonations() {
    const res = await apiClient.get('/donor/donations');
    const data = unwrapApiData(res);
    return Array.isArray(data) ? data : data?.donations || [];
  },
  async createDonation(payload) {
    const res = await apiClient.post('/donor/donations', payload);
    const data = unwrapApiData(res);
    return data?.donation || data;
  },
  async updateDonation(id, payload) {
    const res = await apiClient.put(`/donor/donations/${id}`, payload);
    const data = unwrapApiData(res);
    return data?.donation || data;
  },
  async deleteDonation(id) {
    const res = await apiClient.delete(`/donor/donations/${id}`);
    return unwrapApiData(res);
  },
};

export const requestService = {
  async getRequests() {
    const res = await apiClient.get('/requests');
    const data = unwrapApiData(res);
    return Array.isArray(data) ? data : data?.requests || [];
  },
  async acceptRequest(id) {
    const res = await apiClient.put(`/requests/${id}/accept`);
    return unwrapApiData(res);
  },
  async rejectRequest(id) {
    const res = await apiClient.put(`/requests/${id}/reject`);
    return unwrapApiData(res);
  },
  async completeRequest(id) {
    const res = await apiClient.put(`/requests/${id}/complete`);
    return unwrapApiData(res);
  },
};

export const uploadService = {
  async uploadImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    const res = await apiClient.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const data = unwrapApiData(res);
    return data?.imageUrl || data?.url || '';
  },
};
