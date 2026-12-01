import api from './api';

const theatreService = {
  getAllTheatres: async () => {
    const response = await api.get('/theatres');
    return response.data;
  },

  getTheatreById: async (id) => {
    const response = await api.get(`/theatres/${id}`);
    return response.data;
  },

  getTheatresByCity: async (cityId) => {
    const response = await api.get(`/theatres/city/${cityId}`);
    return response.data;
  },

  addTheatre: async (theatreData) => {
    const response = await api.post('/theatres', theatreData);
    return response.data;
  },

  updateTheatre: async (id, theatreData) => {
    const response = await api.put(`/theatres/${id}`, theatreData);
    return response.data;
  },

  deleteTheatre: async (id) => {
    const response = await api.delete(`/theatres/${id}`);
    return response.data;
  },

  // Screens
  getScreensByTheatre: async (theatreId) => {
    const response = await api.get(`/screens/theatre/${theatreId}`);
    return response.data;
  },

  addScreen: async (screenData) => {
    const response = await api.post('/screens', screenData);
    return response.data;
  },

  updateScreen: async (id, screenData) => {
    const response = await api.put(`/screens/${id}`, screenData);
    return response.data;
  },

  deleteScreen: async (id) => {
    const response = await api.delete(`/screens/${id}`);
    return response.data;
  }
};

export default theatreService;
