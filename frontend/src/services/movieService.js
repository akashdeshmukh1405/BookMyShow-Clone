import api from './api';

const movieService = {
  getAllMovies: async (search = '', status = '') => {
    let url = '/movies';
    const params = {};
    if (search) params.search = search;
    if (status) params.status = status;
    
    const response = await api.get(url, { params });
    return response.data;
  },

  getMovieById: async (id) => {
    const response = await api.get(`/movies/${id}`);
    return response.data;
  },

  addMovie: async (movieData) => {
    const response = await api.post('/movies', movieData);
    return response.data;
  },

  updateMovie: async (id, movieData) => {
    const response = await api.put(`/movies/${id}`, movieData);
    return response.data;
  },

  deleteMovie: async (id) => {
    const response = await api.delete(`/movies/${id}`);
    return response.data;
  }
};

export default movieService;
