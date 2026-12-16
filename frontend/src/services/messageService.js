import api from './api';

export const messageService = {
  async sendMessage(payload) {
    const { data } = await api.post('/messages', payload);
    return data;
  },

  async getMyMessages() {
    const { data } = await api.get('/messages');
    return data;
  },

  async markRead(id) {
    const { data } = await api.patch(`/messages/${id}/read`);
    return data;
  },
};
