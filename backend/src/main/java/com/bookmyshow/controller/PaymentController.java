package com.bookmyshow.controller;

import com.bookmyshow.dto.PaymentVerifyRequest;
import com.bookmyshow.dto.RazorpayOrderResponse;
import com.bookmyshow.entity.Payment;
import com.bookmyshow.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/create-order")
    public ResponseEntity<RazorpayOrderResponse> createOrder(@RequestParam Long bookingId) {
        RazorpayOrderResponse orderResponse = paymentService.createOrder(bookingId);
        return ResponseEntity.ok(orderResponse);
    }

    @PostMapping("/verify")
    public ResponseEntity<Payment> verifyPayment(@Valid @RequestBody PaymentVerifyRequest verifyRequest) {
        Payment payment = paymentService.verifyPayment(verifyRequest);
        return ResponseEntity.ok(payment);
    }
}
