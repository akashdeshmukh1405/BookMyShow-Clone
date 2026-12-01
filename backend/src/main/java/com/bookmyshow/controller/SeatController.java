package com.bookmyshow.controller;

import com.bookmyshow.entity.Seat;
import com.bookmyshow.service.SeatService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/seats")
public class SeatController {

    @Autowired
    private SeatService seatService;

    @GetMapping("/screen/{screenId}")
    public ResponseEntity<List<Seat>> getSeatsByScreen(@PathVariable Long screenId) {
        return ResponseEntity.ok(seatService.getSeatsByScreen(screenId));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Seat> addSeat(@Valid @RequestBody Seat seat) {
        return ResponseEntity.ok(seatService.addSeat(seat));
    }

    @PostMapping("/bulk")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Seat>> bulkCreateSeats(
            @RequestBody Map<String, Object> payload) {
        Long screenId = Long.valueOf(payload.get("screenId").toString());
        int regularRows = Integer.parseInt(payload.get("regularRows").toString());
        int premiumRows = Integer.parseInt(payload.get("premiumRows").toString());
        int reclinerRows = Integer.parseInt(payload.get("reclinerRows").toString());
        int seatsPerRow = Integer.parseInt(payload.get("seatsPerRow").toString());

        List<Seat> createdSeats = seatService.bulkCreateSeats(screenId, regularRows, premiumRows, reclinerRows, seatsPerRow);
        return ResponseEntity.ok(createdSeats);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Seat> updateSeat(@PathVariable Long id, @Valid @RequestBody Seat seatDetails) {
        return ResponseEntity.ok(seatService.updateSeat(id, seatDetails));
    }
}
