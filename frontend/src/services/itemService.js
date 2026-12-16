import api from './api';

export const itemService = {
  async getItems(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    );
    const { data } = await api.get('/items', { params: cleanParams });
    return data;
  },

  async getStats() {
    const { data } = await api.get('/items/stats');
    return data;
  },

  async getItemById(id) {
    const { data } = await api.get(`/items/${id}`);
    return data;
  },

  async getItemMatches(id) {
    const { data } = await api.get(`/items/${id}/matches`);
    return data;
  },

  async getMyItems(params = {}) {
    const { data } = await api.get('/items/my', { params });
    return data;
  },

  async getMyMatches() {
    const { data } = await api.get('/items/my-matches');
    return data;
  },

  async createItem(formData) {
    const { data } = await api.post('/items', formData);
    return data;
  },

  async updateItem(id, payload) {
    const { data } = await api.put(`/items/${id}`, payload);
    return data;
  },

  async deleteItem(id) {
    const { data } = await api.delete(`/items/${id}`);
    return data;
  },
};
