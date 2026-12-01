package com.bookmyshow.service;

import com.bookmyshow.entity.Screen;

import java.util.List;

public interface ScreenService {
    List<Screen> getScreensByTheatre(Long theatreId);
    Screen getScreenById(Long id);
    Screen addScreen(Screen screen);
    Screen updateScreen(Long id, Screen screenDetails);
    void deleteScreen(Long id);
}
