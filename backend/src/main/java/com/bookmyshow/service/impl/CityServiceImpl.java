package com.bookmyshow.service.impl;

import com.bookmyshow.entity.City;
import com.bookmyshow.exception.BadRequestException;
import com.bookmyshow.repository.CityRepository;
import com.bookmyshow.service.CityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CityServiceImpl implements CityService {

    @Autowired
    private CityRepository cityRepository;

    @Override
    public List<City> getAllCities() {
        return cityRepository.findAll();
    }

    @Override
    public City addCity(City city) {
        if (cityRepository.findByNameIgnoreCase(city.getName()).isPresent()) {
            throw new BadRequestException("City with name " + city.getName() + " already exists.");
        }
        return cityRepository.save(city);
    }
}
