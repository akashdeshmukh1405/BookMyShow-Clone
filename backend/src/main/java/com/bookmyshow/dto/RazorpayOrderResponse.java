package com.bookmyshow.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class RazorpayOrderResponse {
    private String orderId;
    private String keyId;
    private Double amount; // In rupees
    private Long amountInPaise; // Razorpay uses paise (amount * 100)
    private String currency;
    private Long bookingId;
    private String bookingReference;
}
