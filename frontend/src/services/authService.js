import api from './api';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },

  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return data;
  },

  async updateProfile(payload) {
    const { data } = await api.patch('/auth/profile', payload);
    return data;
  },

  async toggleBookmark(itemId) {
    const { data } = await api.post(`/auth/bookmarks/${itemId}`);
    return data;
  },

  async getBookmarks() {
    const { data } = await api.get('/auth/bookmarks');
    return data;
  },
};
