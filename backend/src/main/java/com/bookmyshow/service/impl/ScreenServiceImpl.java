package com.bookmyshow.service.impl;

import com.bookmyshow.entity.Screen;
import com.bookmyshow.entity.Theatre;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.ScreenRepository;
import com.bookmyshow.repository.TheatreRepository;
import com.bookmyshow.service.ScreenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ScreenServiceImpl implements ScreenService {

    @Autowired
    private ScreenRepository screenRepository;

    @Autowired
    private TheatreRepository theatreRepository;

    @Override
    public List<Screen> getScreensByTheatre(Long theatreId) {
        if (!theatreRepository.existsById(theatreId)) {
            throw new ResourceNotFoundException("Theatre not found with id: " + theatreId);
        }
        return screenRepository.findByTheatreId(theatreId);
    }

    @Override
    public Screen getScreenById(Long id) {
        return screenRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Screen not found with id: " + id));
    }

    @Override
    public Screen addScreen(Screen screen) {
        Theatre theatre = theatreRepository.findById(screen.getTheatre().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found with id: " + screen.getTheatre().getId()));
        screen.setTheatre(theatre);
        return screenRepository.save(screen);
    }

    @Override
    public Screen updateScreen(Long id, Screen screenDetails) {
        Screen screen = getScreenById(id);
        Theatre theatre = theatreRepository.findById(screenDetails.getTheatre().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found with id: " + screenDetails.getTheatre().getId()));
        
        screen.setName(screenDetails.getName());
        screen.setTheatre(theatre);
        
        return screenRepository.save(screen);
    }

    @Override
    public void deleteScreen(Long id) {
        Screen screen = getScreenById(id);
        screenRepository.delete(screen);
    }
}
