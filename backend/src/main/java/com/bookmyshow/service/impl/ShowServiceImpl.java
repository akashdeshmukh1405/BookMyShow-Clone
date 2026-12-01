package com.bookmyshow.service.impl;

import com.bookmyshow.dto.ShowSeatDto;
import com.bookmyshow.entity.Movie;
import com.bookmyshow.entity.Screen;
import com.bookmyshow.entity.Show;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.*;
import com.bookmyshow.service.ShowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ShowServiceImpl implements ShowService {

    @Autowired
    private ShowRepository showRepository;

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private ScreenRepository screenRepository;

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private BookingSeatRepository bookingSeatRepository;

    @Autowired
    private TheatreRepository theatreRepository;

    @Override
    public List<Show> getShowsByMovieAndCityAndDate(Long movieId, Long cityId, LocalDate date) {
        LocalDate today = LocalDate.now();
        if (date.isBefore(today)) {
            return java.util.Collections.emptyList();
        }
        List<Show> shows = showRepository.findByMovieIdAndScreenTheatreCityIdAndShowDate(movieId, cityId, date);
        if (date.equals(today)) {
            java.time.LocalTime now = java.time.LocalTime.now();
            return shows.stream()
                    .filter(show -> show.getStartTime().isAfter(now))
                    .collect(Collectors.toList());
        }
        return shows;
    }

    @Override
    public List<Show> getShowsByTheatreAndDate(Long theatreId, LocalDate date) {
        LocalDate today = LocalDate.now();
        if (date.isBefore(today)) {
            return java.util.Collections.emptyList();
        }
        List<Show> shows = showRepository.findByScreenTheatreIdAndShowDate(theatreId, date);
        if (date.equals(today)) {
            java.time.LocalTime now = java.time.LocalTime.now();
            return shows.stream()
                    .filter(show -> show.getStartTime().isAfter(now))
                    .collect(Collectors.toList());
        }
        return shows;
    }

    @Override
    public Show getShowById(Long id) {
        return showRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Show not found with id: " + id));
    }

    @Override
    public List<ShowSeatDto> getShowSeats(Long showId) {
        Show show = getShowById(showId);
        
        // 1. Get all seats in the screen configured for this show
        List<com.bookmyshow.entity.Seat> allSeats = seatRepository.findByScreenIdOrderBySeatNumber(show.getScreen().getId());
        
        // 2. Get the list of all seat IDs that have been booked for this show and are not cancelled
        List<Long> bookedSeatIds = bookingSeatRepository.findBookedSeatIdsForShow(showId);

        // 3. Map to DTOs with availability state
        return allSeats.stream().map(seat -> ShowSeatDto.builder()
                .id(seat.getId())
                .seatNumber(seat.getSeatNumber())
                .seatType(seat.getSeatType())
                .price(seat.getPrice())
                .booked(bookedSeatIds.contains(seat.getId()))
                .build()
        ).collect(Collectors.toList());
    }

    @Override
    public Show addShow(Show show) {
        Movie movie = movieRepository.findById(show.getMovie().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id: " + show.getMovie().getId()));
        
        Screen screen = screenRepository.findById(show.getScreen().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Screen not found with id: " + show.getScreen().getId()));

        show.setMovie(movie);
        show.setScreen(screen);
        
        return showRepository.save(show);
    }

    @Override
    public Show updateShow(Long id, Show showDetails) {
        Show show = getShowById(id);
        
        Movie movie = movieRepository.findById(showDetails.getMovie().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id: " + showDetails.getMovie().getId()));
        
        Screen screen = screenRepository.findById(showDetails.getScreen().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Screen not found with id: " + showDetails.getScreen().getId()));

        show.setMovie(movie);
        show.setScreen(screen);
        show.setShowDate(showDetails.getShowDate());
        show.setStartTime(showDetails.getStartTime());
        show.setEndTime(showDetails.getEndTime());
        show.setPrice(showDetails.getPrice());
        
        return showRepository.save(show);
    }

    @Override
    public void deleteShow(Long id) {
        Show show = getShowById(id);
        showRepository.delete(show);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void generateShowsForMovie(Long movieId, List<Long> cityIds, Integer futureDays) {
        Movie movie = movieRepository.findById(movieId)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id: " + movieId));

        List<Long> targetCityIds = cityIds;
        if (targetCityIds == null || targetCityIds.isEmpty()) {
            targetCityIds = movie.getCities().stream()
                    .map(com.bookmyshow.entity.City::getId)
                    .collect(Collectors.toList());
        }

        if (targetCityIds.isEmpty()) {
            return;
        }

        java.time.LocalTime firstTime = movie.getFirstShowTime() != null ? movie.getFirstShowTime() : java.time.LocalTime.of(10, 0);
        java.time.LocalTime lastTime = movie.getLastShowTime() != null ? movie.getLastShowTime() : java.time.LocalTime.of(22, 0);
        int interval = movie.getShowInterval() != null ? movie.getShowInterval() : 3;
        double price = movie.getDefaultPrice() != null ? movie.getDefaultPrice() : 200.0;
        int days = futureDays != null ? futureDays : (movie.getFutureDays() != null ? movie.getFutureDays() : 7);

        LocalDate today = LocalDate.now();

        List<java.time.LocalTime> startTimes = new java.util.ArrayList<>();
        java.time.LocalTime tempTime = firstTime;
        while (true) {
            startTimes.add(tempTime);
            if (interval <= 0) break;
            java.time.LocalTime nextTime = tempTime.plusHours(interval);
            if (nextTime.isBefore(tempTime) || nextTime.isAfter(lastTime)) {
                break;
            }
            tempTime = nextTime;
        }

        for (Long cityId : targetCityIds) {
            List<com.bookmyshow.entity.Theatre> theatres = theatreRepository.findByCityId(cityId);
            for (com.bookmyshow.entity.Theatre theatre : theatres) {
                List<Screen> screens = screenRepository.findByTheatreId(theatre.getId());
                for (Screen screen : screens) {
                    for (int dayOffset = 0; dayOffset < days; dayOffset++) {
                        LocalDate showDate = today.plusDays(dayOffset);
                        for (java.time.LocalTime startTime : startTimes) {
                            if (!showRepository.existsByScreenIdAndShowDateAndStartTime(screen.getId(), showDate, startTime)) {
                                java.time.LocalTime endTime = startTime.plusMinutes(movie.getDuration() != null ? movie.getDuration() : 120);
                                Show show = Show.builder()
                                        .movie(movie)
                                        .screen(screen)
                                        .showDate(showDate)
                                        .startTime(startTime)
                                        .endTime(endTime)
                                        .price(price)
                                        .build();
                                showRepository.save(show);
                            }
                        }
                    }
                }
            }
        }
    }
}
