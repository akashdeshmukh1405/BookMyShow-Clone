import api from './api';

const cityService = {
  getCities: async () => {
    const response = await api.get('/cities');
    return response.data;
  },

  addCity: async (cityName) => {
    const response = await api.post('/cities', { name: cityName });
    return response.data;
  }
};

export default cityService;
