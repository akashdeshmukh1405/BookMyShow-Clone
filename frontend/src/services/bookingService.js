import api from './api';

const bookingService = {
  createBooking: async (showId, seatIds) => {
    const response = await api.post('/bookings', { showId, seatIds });
    return response.data;
  },

  getBookingById: async (id) => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  getBookingsByUser: async (userId) => {
    const response = await api.get(`/bookings/user/${userId}`);
    return response.data;
  },

  cancelBooking: async (id) => {
    const response = await api.post(`/bookings/${id}/cancel`);
    return response.data;
  }
};

export default bookingService;
