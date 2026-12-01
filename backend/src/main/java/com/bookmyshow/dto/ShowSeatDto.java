package com.bookmyshow.dto;

import com.bookmyshow.entity.SeatType;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ShowSeatDto {
    private Long id;
    private String seatNumber;
    private SeatType seatType;
    private Double price;
    private boolean booked;
}
