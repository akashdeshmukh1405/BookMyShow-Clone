package com.bookmyshow.service;

import com.bookmyshow.dto.ShowSeatDto;
import com.bookmyshow.entity.Show;

import java.time.LocalDate;
import java.util.List;

public interface ShowService {
    List<Show> getShowsByMovieAndCityAndDate(Long movieId, Long cityId, LocalDate date);
    List<Show> getShowsByTheatreAndDate(Long theatreId, LocalDate date);
    Show getShowById(Long id);
    List<ShowSeatDto> getShowSeats(Long showId);
    Show addShow(Show show);
    Show updateShow(Long id, Show showDetails);
    void deleteShow(Long id);
    void generateShowsForMovie(Long movieId, List<Long> cityIds, Integer futureDays);
}
