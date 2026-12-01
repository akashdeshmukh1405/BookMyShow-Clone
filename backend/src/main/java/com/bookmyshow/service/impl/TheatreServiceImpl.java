package com.bookmyshow.service.impl;

import com.bookmyshow.entity.City;
import com.bookmyshow.entity.Theatre;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.CityRepository;
import com.bookmyshow.repository.TheatreRepository;
import com.bookmyshow.service.TheatreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TheatreServiceImpl implements TheatreService {

    @Autowired
    private TheatreRepository theatreRepository;

    @Autowired
    private CityRepository cityRepository;

    @Override
    public List<Theatre> getAllTheatres() {
        return theatreRepository.findAll();
    }

    @Override
    public Theatre getTheatreById(Long id) {
        return theatreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found with id: " + id));
    }

    @Override
    public List<Theatre> getTheatresByCity(Long cityId) {
        if (!cityRepository.existsById(cityId)) {
            throw new ResourceNotFoundException("City not found with id: " + cityId);
        }
        return theatreRepository.findByCityId(cityId);
    }

    @Override
    public Theatre addTheatre(Theatre theatre) {
        City city = cityRepository.findById(theatre.getCity().getId())
                .orElseThrow(() -> new ResourceNotFoundException("City not found with id: " + theatre.getCity().getId()));
        theatre.setCity(city);
        return theatreRepository.save(theatre);
    }

    @Override
    public Theatre updateTheatre(Long id, Theatre theatreDetails) {
        Theatre theatre = getTheatreById(id);
        City city = cityRepository.findById(theatreDetails.getCity().getId())
                .orElseThrow(() -> new ResourceNotFoundException("City not found with id: " + theatreDetails.getCity().getId()));
        
        theatre.setName(theatreDetails.getName());
        theatre.setAddress(theatreDetails.getAddress());
        theatre.setCity(city);
        
        return theatreRepository.save(theatre);
    }

    @Override
    public void deleteTheatre(Long id) {
        Theatre theatre = getTheatreById(id);
        theatreRepository.delete(theatre);
    }
}
