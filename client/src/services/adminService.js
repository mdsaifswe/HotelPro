import api from './api';

export const adminService = {
  getDashboardStats: async () => {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },
  getUsers: async (params = {}) => {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },
  getUserById: async (id) => {
    const { data } = await api.get(`/admin/users/${id}`);
    return data;
  },
  updateUser: async (id, payload) => {
    const { data } = await api.patch(`/admin/users/${id}`, payload);
    return data;
  },
  updateBookingStatus: async (id, status) => {
    const { data } = await api.patch(`/admin/bookings/${id}/status`, { status });
    return data;
  },
};
