import api from './api';

const showService = {
  getShowsByMovieAndCityAndDate: async (movieId, cityId, date) => {
    const response = await api.get(`/shows/movie/${movieId}`, {
      params: { cityId, date }
    });
    return response.data;
  },

  getShowsByTheatreAndDate: async (theatreId, date) => {
    const response = await api.get(`/shows/theatre/${theatreId}`, {
      params: { date }
    });
    return response.data;
  },

  getShowById: async (showId) => {
    const response = await api.get(`/shows/${showId}`);
    return response.data;
  },

  getShowSeats: async (showId) => {
    const response = await api.get(`/shows/${showId}/seats`);
    return response.data;
  },

  addShow: async (showData) => {
    const response = await api.post('/shows', showData);
    return response.data;
  },

  updateShow: async (id, showData) => {
    const response = await api.put(`/shows/${id}`, showData);
    return response.data;
  },

  deleteShow: async (id) => {
    const response = await api.delete(`/shows/${id}`);
    return response.data;
  },

  // Bulk create seats for layout
  bulkCreateSeats: async (screenId, regularRows, premiumRows, reclinerRows, seatsPerRow) => {
    const response = await api.post('/seats/bulk', {
      screenId,
      regularRows,
      premiumRows,
      reclinerRows,
      seatsPerRow
    });
    return response.data;
  }
};

export default showService;
