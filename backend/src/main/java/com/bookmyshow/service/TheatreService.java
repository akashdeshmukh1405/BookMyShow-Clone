package com.bookmyshow.service;

import com.bookmyshow.entity.Theatre;

import java.util.List;

public interface TheatreService {
    List<Theatre> getAllTheatres();
    Theatre getTheatreById(Long id);
    List<Theatre> getTheatresByCity(Long cityId);
    Theatre addTheatre(Theatre theatre);
    Theatre updateTheatre(Long id, Theatre theatreDetails);
    void deleteTheatre(Long id);
}
