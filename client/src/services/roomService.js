import api from './api';

export const roomService = {
  getRooms: async (params = {}) => {
    const { data } = await api.get('/rooms', { params });
    return data;
  },
  getRoomById: async (id) => {
    const { data } = await api.get(`/rooms/${id}`);
    return data;
  },
  checkAvailability: async (params) => {
    const { data } = await api.get('/rooms/availability', { params });
    return data;
  },
  createRoom: async (payload) => {
    const { data } = await api.post('/rooms', payload);
    return data;
  },
  updateRoom: async (id, payload) => {
    const { data } = await api.put(`/rooms/${id}`, payload);
    return data;
  },
  deleteRoom: async (id) => {
    const { data } = await api.delete(`/rooms/${id}`);
    return data;
  },
};
