package com.bookmyshow.service;

import com.bookmyshow.entity.Movie;
import com.bookmyshow.entity.MovieStatus;

import java.util.List;

public interface MovieService {
    List<Movie> getAllMovies(String search, MovieStatus status);
    Movie getMovieById(Long id);
    Movie addMovie(Movie movie);
    Movie updateMovie(Long id, Movie movieDetails);
    void deleteMovie(Long id);
}
