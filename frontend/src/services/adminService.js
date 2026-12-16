import api from './api';

export const adminService = {
  async getOverview() {
    const { data } = await api.get('/admin/overview');
    return data;
  },

  async getUsers() {
    const { data } = await api.get('/admin/users');
    return data;
  },

  async updateUserRole(userId, role) {
    const { data } = await api.patch(`/admin/users/${userId}/role`, { role });
    return data;
  },
};
