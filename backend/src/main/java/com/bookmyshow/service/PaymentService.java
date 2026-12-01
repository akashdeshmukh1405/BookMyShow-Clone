package com.bookmyshow.service;

import com.bookmyshow.dto.PaymentVerifyRequest;
import com.bookmyshow.dto.RazorpayOrderResponse;
import com.bookmyshow.entity.Payment;

public interface PaymentService {
    RazorpayOrderResponse createOrder(Long bookingId);
    Payment verifyPayment(PaymentVerifyRequest request);
}
