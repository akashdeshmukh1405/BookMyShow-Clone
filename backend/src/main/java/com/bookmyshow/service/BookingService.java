package com.bookmyshow.service;

import com.bookmyshow.dto.BookingRequest;
import com.bookmyshow.dto.BookingResponse;
import com.bookmyshow.entity.Booking;

import java.util.List;

public interface BookingService {
    Booking createBooking(BookingRequest request, String userEmail);
    Booking getBookingById(Long id);
    BookingResponse getBookingDetails(Long id);
    List<BookingResponse> getBookingsByUser(Long userId);
    Booking cancelBooking(Long bookingId);
}
