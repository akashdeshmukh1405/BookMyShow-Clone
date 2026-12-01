package com.bookmyshow.service;

import com.bookmyshow.entity.City;

import java.util.List;

public interface CityService {
    List<City> getAllCities();
    City addCity(City city);
}
