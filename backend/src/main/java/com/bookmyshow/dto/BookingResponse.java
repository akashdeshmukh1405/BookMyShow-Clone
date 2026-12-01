package com.bookmyshow.dto;

import com.bookmyshow.entity.BookingStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class BookingResponse {
    private Long id;
    private String bookingReference;
    private Long showId;
    private String movieTitle;
    private String posterUrl;
    private String theatreName;
    private String theatreAddress;
    private String screenName;
    private String showDate;
    private String startTime;
    private String endTime;
    private List<String> seatNumbers;
    private Double totalAmount;
    private BookingStatus status;
    private LocalDateTime bookingDate;
}
