import apiClient from './apiClient.js';
import { unwrapApiData } from '../utils/formatters.js';

export const authService = {
  async register(payload) {
    const res = await apiClient.post('/auth/register', payload);
    return unwrapApiData(res);
  },
  async login(payload) {
    const res = await apiClient.post('/auth/login', payload);
    return unwrapApiData(res);
  },
  async refreshToken() {
    const res = await apiClient.post('/auth/refresh-token', {});
    return unwrapApiData(res);
  },
  async logout() {
    const res = await apiClient.post('/auth/logout', {});
    return unwrapApiData(res);
  },
  async getMe() {
    const res = await apiClient.get('/auth/me');
    return unwrapApiData(res);
  },
  async updateProfile(payload) {
    const res = await apiClient.put('/auth/profile', payload);
    return unwrapApiData(res);
  },
  async changePassword(payload) {
    const res = await apiClient.put('/auth/change-password', payload);
    return unwrapApiData(res);
  },
  async forgotPassword(email) {
    const res = await apiClient.post('/auth/forgot-password', { email });
    return unwrapApiData(res);
  },
  async resetPassword(payload) {
    const res = await apiClient.post('/auth/reset-password', payload);
    return unwrapApiData(res);
  },
};
