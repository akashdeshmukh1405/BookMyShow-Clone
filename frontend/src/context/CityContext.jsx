import React, { createContext, useState, useEffect, useContext } from 'react';
import cityService from '../services/cityService';

const CityContext = createContext(null);

export const CityProvider = ({ children }) => {
  const [selectedCity, setSelectedCity] = useState(null);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCities = async () => {
    try {
      const data = await cityService.getCities();
      setCities(data);
      
      // Try to recover previously selected city from local storage
      const savedCity = localStorage.getItem('selectedCity');
      if (savedCity) {
        const parsed = JSON.parse(savedCity);
        // Verify it still exists in the loaded list
        const match = data.find(c => c.id === parsed.id);
        if (match) {
          setSelectedCity(match);
        } else if (data.length > 0) {
          setSelectedCity(data[0]);
        }
      } else if (data.length > 0) {
        setSelectedCity(data[0]);
      }
    } catch (error) {
      console.error("Failed to load cities in context:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCities();
  }, []);

  const selectCity = (city) => {
    setSelectedCity(city);
    if (city) {
      localStorage.setItem('selectedCity', JSON.stringify(city));
    } else {
      localStorage.removeItem('selectedCity');
    }
  };

  return (
    <CityContext.Provider value={{ selectedCity, selectCity, cities, loading, refreshCities: loadCities }}>
      {children}
    </CityContext.Provider>
  );
};

export const useCity = () => {
  return useContext(CityContext);
};
