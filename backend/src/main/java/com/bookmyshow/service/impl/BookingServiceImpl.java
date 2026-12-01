package com.bookmyshow.service.impl;

import com.bookmyshow.dto.BookingRequest;
import com.bookmyshow.dto.BookingResponse;
import com.bookmyshow.entity.*;
import com.bookmyshow.exception.BadRequestException;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.exception.SeatAlreadyBookedException;
import com.bookmyshow.repository.*;
import com.bookmyshow.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookingServiceImpl implements BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private BookingSeatRepository bookingSeatRepository;

    @Autowired
    private ShowRepository showRepository;

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    @Transactional
    public Booking createBooking(BookingRequest request, String userEmail) {
        // 1. Resolve User
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        // 2. Lock the Show row to prevent concurrent bookings on the same show
        Show show = showRepository.findAndLockById(request.getShowId())
                .orElseThrow(() -> new ResourceNotFoundException("Show not found with id: " + request.getShowId()));

        // 3. Retrieve all currently occupied seat IDs for this show (excluding cancelled)
        List<Long> bookedSeatIds = bookingSeatRepository.findBookedSeatIdsForShow(show.getId());

        // 4. Validate seat availability
        for (Long requestedSeatId : request.getSeatIds()) {
            if (bookedSeatIds.contains(requestedSeatId)) {
                throw new SeatAlreadyBookedException("One or more selected seats are already booked. Please choose different seats.");
            }
        }

        // 5. Fetch Seat entities
        List<Seat> seats = seatRepository.findAllById(request.getSeatIds());
        if (seats.size() != request.getSeatIds().size()) {
            throw new BadRequestException("Some selected seats are invalid.");
        }

        // Ensure all seats belong to the screen of the show
        for (Seat seat : seats) {
            if (!seat.getScreen().getId().equals(show.getScreen().getId())) {
                throw new BadRequestException("Seat " + seat.getSeatNumber() + " does not belong to the selected show screen.");
            }
        }

        // 6. Calculate total amount
        double subtotal = seats.stream().mapToDouble(Seat::getPrice).sum();
        double convenienceFee = seats.size() * 40.0; // ₹40 convenience fee per ticket
        double total = subtotal + convenienceFee;

        // 7. Generate a unique booking reference
        String ref = "MB" + System.currentTimeMillis();

        // 8. Create booking in PENDING status
        Booking booking = Booking.builder()
                .bookingReference(ref)
                .user(user)
                .show(show)
                .totalAmount(total)
                .status(BookingStatus.PENDING)
                .build();

        booking = bookingRepository.save(booking);

        // 9. Save each seat mapping
        for (Seat seat : seats) {
            BookingSeat bs = BookingSeat.builder()
                    .booking(booking)
                    .seat(seat)
                    .price(seat.getPrice())
                    .build();
            bookingSeatRepository.save(bs);
        }

        return booking;
    }

    @Override
    public Booking getBookingById(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public BookingResponse getBookingDetails(Long id) {
        Booking booking = getBookingById(id);
        List<BookingSeat> bookingSeats = bookingSeatRepository.findByBookingId(booking.getId());
        List<String> seatNumbers = bookingSeats.stream()
                .map(bs -> bs.getSeat().getSeatNumber())
                .collect(Collectors.toList());

        Show show = booking.getShow();
        Movie movie = show.getMovie();
        Theatre theatre = show.getScreen().getTheatre();

        DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("hh:mm a");

        return BookingResponse.builder()
                .id(booking.getId())
                .bookingReference(booking.getBookingReference())
                .showId(show.getId())
                .movieTitle(movie.getTitle())
                .posterUrl(movie.getPosterUrl())
                .theatreName(theatre.getName())
                .theatreAddress(theatre.getAddress())
                .screenName(show.getScreen().getName())
                .showDate(show.getShowDate().toString())
                .startTime(show.getStartTime().format(timeFormatter))
                .endTime(show.getEndTime().format(timeFormatter))
                .seatNumbers(seatNumbers)
                .totalAmount(booking.getTotalAmount())
                .status(booking.getStatus())
                .bookingDate(booking.getBookingDate())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingResponse> getBookingsByUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User not found with id: " + userId);
        }
        
        List<Booking> bookings = bookingRepository.findByUserIdOrderByBookingDateDesc(userId);
        
        return bookings.stream()
                .map(b -> getBookingDetails(b.getId()))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public Booking cancelBooking(Long bookingId) {
        Booking booking = getBookingById(bookingId);
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Booking is already cancelled.");
        }
        
        booking.setStatus(BookingStatus.CANCELLED);
        return bookingRepository.save(booking);
    }
}
