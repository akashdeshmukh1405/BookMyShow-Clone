package com.bookmyshow.service.impl;

import com.bookmyshow.entity.Movie;
import com.bookmyshow.entity.MovieStatus;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.MovieRepository;
import com.bookmyshow.repository.CityRepository;
import com.bookmyshow.service.MovieService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class MovieServiceImpl implements MovieService {

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private CityRepository cityRepository;

    @Autowired
    private com.bookmyshow.service.ShowService showService;

    @Override
    public List<Movie> getAllMovies(String search, MovieStatus status) {
        if (StringUtils.hasText(search)) {
            return movieRepository.searchMovies(search);
        } else if (status != null) {
            return movieRepository.findByStatus(status);
        }
        return movieRepository.findAll();
    }

    @Override
    public Movie getMovieById(Long id) {
        return movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id: " + id));
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public Movie addMovie(Movie movie) {
        if (movie.getCities() != null && !movie.getCities().isEmpty()) {
            List<com.bookmyshow.entity.City> realCities = new java.util.ArrayList<>();
            for (com.bookmyshow.entity.City city : movie.getCities()) {
                com.bookmyshow.entity.City realCity = cityRepository.findById(city.getId())
                        .orElseThrow(() -> new ResourceNotFoundException("City not found with id: " + city.getId()));
                realCities.add(realCity);
            }
            movie.setCities(realCities);
        }

        Movie savedMovie = movieRepository.save(movie);
        try {
            showService.generateShowsForMovie(savedMovie.getId(), null, null);
        } catch (Exception e) {
            System.err.println("Warning: Auto-generated shows failed on add: " + e.getMessage());
        }
        return savedMovie;
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public Movie updateMovie(Long id, Movie movieDetails) {
        Movie movie = getMovieById(id);
        movie.setTitle(movieDetails.getTitle());
        movie.setDescription(movieDetails.getDescription());
        movie.setLanguage(movieDetails.getLanguage());
        movie.setGenre(movieDetails.getGenre());
        movie.setDuration(movieDetails.getDuration());
        movie.setReleaseDate(movieDetails.getReleaseDate());
        movie.setRating(movieDetails.getRating());
        movie.setPosterUrl(movieDetails.getPosterUrl());
        movie.setTrailerUrl(movieDetails.getTrailerUrl());
        movie.setStatus(movieDetails.getStatus());
        
        // Update scheduling configurations
        if (movieDetails.getCities() != null) {
            List<com.bookmyshow.entity.City> realCities = new java.util.ArrayList<>();
            for (com.bookmyshow.entity.City city : movieDetails.getCities()) {
                com.bookmyshow.entity.City realCity = cityRepository.findById(city.getId())
                        .orElseThrow(() -> new ResourceNotFoundException("City not found with id: " + city.getId()));
                realCities.add(realCity);
            }
            movie.setCities(realCities);
        } else {
            movie.setCities(new java.util.ArrayList<>());
        }
        
        movie.setFirstShowTime(movieDetails.getFirstShowTime());
        movie.setLastShowTime(movieDetails.getLastShowTime());
        movie.setShowInterval(movieDetails.getShowInterval());
        movie.setDefaultPrice(movieDetails.getDefaultPrice());
        movie.setFutureDays(movieDetails.getFutureDays());

        Movie savedMovie = movieRepository.save(movie);
        try {
            showService.generateShowsForMovie(savedMovie.getId(), null, null);
        } catch (Exception e) {
            System.err.println("Warning: Auto-generated shows failed on update: " + e.getMessage());
        }
        return savedMovie;
    }

    @Override
    public void deleteMovie(Long id) {
        Movie movie = getMovieById(id);
        movieRepository.delete(movie);
    }
}
