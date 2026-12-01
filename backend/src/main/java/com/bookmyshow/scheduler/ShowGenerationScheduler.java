package com.bookmyshow.scheduler;

import com.bookmyshow.entity.Movie;
import com.bookmyshow.entity.MovieStatus;
import com.bookmyshow.repository.MovieRepository;
import com.bookmyshow.service.ShowService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@Slf4j
public class ShowGenerationScheduler {

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private ShowService showService;

    // Run every day at midnight to generate shows for the next configured days
    @Scheduled(cron = "0 0 0 * * ?")
    public void runAutomaticShowGeneration() {
        log.info("Starting scheduled daily show generation...");
        try {
            List<Movie> moviesToProcess = new ArrayList<>();
            moviesToProcess.addAll(movieRepository.findByStatus(MovieStatus.NOW_SHOWING));
            moviesToProcess.addAll(movieRepository.findByStatus(MovieStatus.UPCOMING));

            for (Movie movie : moviesToProcess) {
                if (!movie.getCities().isEmpty()) {
                    log.info("Automatically generating shows for movie: {}", movie.getTitle());
                    showService.generateShowsForMovie(movie.getId(), null, null);
                }
            }
            log.info("Scheduled daily show generation completed successfully.");
        } catch (Exception e) {
            log.error("Error during scheduled show generation", e);
        }
    }
}
