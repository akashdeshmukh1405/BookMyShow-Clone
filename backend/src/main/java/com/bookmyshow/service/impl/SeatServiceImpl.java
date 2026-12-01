package com.bookmyshow.service.impl;

import com.bookmyshow.entity.Screen;
import com.bookmyshow.entity.Seat;
import com.bookmyshow.entity.SeatType;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.ScreenRepository;
import com.bookmyshow.repository.SeatRepository;
import com.bookmyshow.service.SeatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class SeatServiceImpl implements SeatService {

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private ScreenRepository screenRepository;

    @Override
    public List<Seat> getSeatsByScreen(Long screenId) {
        if (!screenRepository.existsById(screenId)) {
            throw new ResourceNotFoundException("Screen not found with id: " + screenId);
        }
        return seatRepository.findByScreenIdOrderBySeatNumber(screenId);
    }

    @Override
    public Seat addSeat(Seat seat) {
        Screen screen = screenRepository.findById(seat.getScreen().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Screen not found with id: " + seat.getScreen().getId()));
        seat.setScreen(screen);
        return seatRepository.save(seat);
    }

    @Override
    @Transactional
    public List<Seat> bulkCreateSeats(Long screenId, int regularRows, int premiumRows, int reclinerRows, int seatsPerRow) {
        Screen screen = screenRepository.findById(screenId)
                .orElseThrow(() -> new ResourceNotFoundException("Screen not found with id: " + screenId));

        // Delete existing seats if any to allow redesigning (database constraints will block this if seats are already booked)
        List<Seat> existingSeats = seatRepository.findByScreenIdOrderBySeatNumber(screenId);
        if (!existingSeats.isEmpty()) {
            seatRepository.deleteAll(existingSeats);
        }

        List<Seat> seatsToSave = new ArrayList<>();
        int currentRowIndex = 0;

        // Generate Regular seats
        currentRowIndex = generateSeatsForTier(screen, 'A', currentRowIndex, regularRows, seatsPerRow, SeatType.REGULAR, 150.0, seatsToSave);
        
        // Generate Premium seats
        currentRowIndex = generateSeatsForTier(screen, (char) ('A' + currentRowIndex), 0, premiumRows, seatsPerRow, SeatType.PREMIUM, 250.0, seatsToSave);
        
        // Generate Recliner seats
        generateSeatsForTier(screen, (char) ('A' + currentRowIndex), 0, reclinerRows, seatsPerRow, SeatType.RECLINER, 400.0, seatsToSave);

        return seatRepository.saveAll(seatsToSave);
    }

    private int generateSeatsForTier(Screen screen, char startChar, int relativeRowOffset, int rowCount, int seatsPerRow, SeatType type, double basePrice, List<Seat> seatsList) {
        for (int r = 0; r < rowCount; r++) {
            char rowLetter = (char) (startChar + r);
            for (int c = 1; c <= seatsPerRow; c++) {
                String seatNumber = String.valueOf(rowLetter) + c;
                Seat seat = Seat.builder()
                        .seatNumber(seatNumber)
                        .seatType(type)
                        .price(basePrice)
                        .screen(screen)
                        .build();
                seatsList.add(seat);
            }
        }
        return relativeRowOffset + rowCount;
    }

    @Override
    public Seat updateSeat(Long id, Seat seatDetails) {
        Seat seat = seatRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Seat not found with id: " + id));
        
        seat.setSeatNumber(seatDetails.getSeatNumber());
        seat.setSeatType(seatDetails.getSeatType());
        seat.setPrice(seatDetails.getPrice());
        
        return seatRepository.save(seat);
    }
}
