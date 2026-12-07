import api from './api';

export const bookingService = {
  createBooking: async (payload) => {
    const { data } = await api.post('/bookings', payload);
    return data;
  },
  getMyBookings: async (params = {}) => {
    const { data } = await api.get('/bookings/my-bookings', { params });
    return data;
  },
  getBookingById: async (id) => {
    const { data } = await api.get(`/bookings/${id}`);
    return data;
  },
  cancelBooking: async (id) => {
    const { data } = await api.patch(`/bookings/${id}/cancel`);
    return data;
  },
  getAllBookings: async (params = {}) => {
    const { data } = await api.get('/bookings', { params });
    return data;
  },
};
