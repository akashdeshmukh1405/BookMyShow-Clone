package com.bookmyshow.repository;

import com.bookmyshow.entity.Show;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ShowRepository extends JpaRepository<Show, Long> {
    List<Show> findByMovieIdAndShowDate(Long movieId, LocalDate showDate);
    
    List<Show> findByScreenTheatreIdAndShowDate(Long theatreId, LocalDate showDate);

    List<Show> findByMovieIdAndScreenTheatreCityIdAndShowDate(Long movieId, Long cityId, LocalDate showDate);

    boolean existsByScreenIdAndShowDateAndStartTime(Long screenId, LocalDate showDate, java.time.LocalTime startTime);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("SELECT s FROM Show s WHERE s.id = :id")
    java.util.Optional<Show> findAndLockById(@org.springframework.data.repository.query.Param("id") Long id);
}
