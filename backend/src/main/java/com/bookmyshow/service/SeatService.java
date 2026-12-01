package com.bookmyshow.service;

import com.bookmyshow.entity.Seat;

import java.util.List;

public interface SeatService {
    List<Seat> getSeatsByScreen(Long screenId);
    Seat addSeat(Seat seat);
    List<Seat> bulkCreateSeats(Long screenId, int regularRows, int premiumRows, int reclinerRows, int seatsPerRow);
    Seat updateSeat(Long id, Seat seatDetails);
}
