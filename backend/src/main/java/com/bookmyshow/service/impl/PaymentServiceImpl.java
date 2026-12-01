package com.bookmyshow.service.impl;

import com.bookmyshow.dto.PaymentVerifyRequest;
import com.bookmyshow.dto.RazorpayOrderResponse;
import com.bookmyshow.entity.Booking;
import com.bookmyshow.entity.BookingStatus;
import com.bookmyshow.entity.Payment;
import com.bookmyshow.entity.PaymentStatus;
import com.bookmyshow.exception.BadRequestException;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.BookingRepository;
import com.bookmyshow.repository.PaymentRepository;
import com.bookmyshow.service.PaymentService;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SignatureException;
import java.util.Optional;

@Service
@Slf4j
public class PaymentServiceImpl implements PaymentService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    @Override
    @Transactional
    public RazorpayOrderResponse createOrder(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Booking is not in PENDING state. Current status: " + booking.getStatus());
        }

        // Check if a payment record already exists for this booking
        Optional<Payment> existingPayment = paymentRepository.findByBookingId(bookingId);
        if (existingPayment.isPresent() && existingPayment.get().getStatus() == PaymentStatus.CREATED) {
            Payment payment = existingPayment.get();
            return buildOrderResponse(payment.getRazorpayOrderId(), booking);
        }

        double totalAmount = booking.getTotalAmount();
        long amountInPaise = Math.round(totalAmount * 100);

        String orderId;

        // Bypassing Razorpay HTTP call if developer placeholder variables are active
        if (isMockMode()) {
            log.info("Razorpay keys are placeholders. Operating in Mock Payment Sandbox Mode.");
            orderId = "order_mock_" + System.currentTimeMillis();
        } else {
            try {
                com.razorpay.RazorpayClient razorpay = new com.razorpay.RazorpayClient(razorpayKeyId, razorpayKeySecret);
                JSONObject orderRequest = new JSONObject();
                orderRequest.put("amount", amountInPaise);
                orderRequest.put("currency", "INR");
                orderRequest.put("receipt", booking.getBookingReference());
                
                com.razorpay.Order order = razorpay.orders.create(orderRequest);
                orderId = order.get("id");
            } catch (Exception e) {
                log.error("Razorpay order creation failed: {}", e.getMessage());
                throw new BadRequestException("Failed to generate payment gateway order token: " + e.getMessage());
            }
        }

        // Save payment attempt
        Payment payment = Payment.builder()
                .booking(booking)
                .razorpayOrderId(orderId)
                .amount(totalAmount)
                .status(PaymentStatus.CREATED)
                .build();
        paymentRepository.save(payment);

        return buildOrderResponse(orderId, booking);
    }

    @Override
    @Transactional
    public Payment verifyPayment(PaymentVerifyRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + request.getBookingId()));

        Payment payment = paymentRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found for Order ID: " + request.getRazorpayOrderId()));

        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            return payment;
        }

        boolean isSignatureValid = false;

        if (request.getRazorpayOrderId().startsWith("order_mock_")) {
            // Auto approve mock sandbox payments
            isSignatureValid = true;
            log.info("Mock payment verification successful for Order: {}", request.getRazorpayOrderId());
        } else {
            try {
                String payload = request.getRazorpayOrderId() + "|" + request.getRazorpayPaymentId();
                String computedSignature = calculateHmacSha256(payload, razorpayKeySecret);
                isSignatureValid = computedSignature.equals(request.getRazorpaySignature());
            } catch (Exception e) {
                log.error("Signature calculation error: {}", e.getMessage());
            }
        }

        if (isSignatureValid) {
            // 1. Update Payment Status to SUCCESS
            payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
            payment.setStatus(PaymentStatus.SUCCESS);
            paymentRepository.save(payment);

            // 2. Confirm Booking (permanently lock seats)
            booking.setStatus(BookingStatus.CONFIRMED);
            bookingRepository.save(booking);

            return payment;
        } else {
            // 1. Update Payment Status to FAILED
            payment.setStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);

            // 2. Cancel Booking (unlock seats)
            booking.setStatus(BookingStatus.CANCELLED);
            bookingRepository.save(booking);

            throw new BadRequestException("Payment verification signature mismatch. Reservation cancelled.");
        }
    }

    private boolean isMockMode() {
        return razorpayKeyId == null || razorpayKeySecret == null ||
               razorpayKeyId.contains("placeholder") || razorpayKeySecret.contains("placeholder") ||
               razorpayKeyId.isEmpty() || razorpayKeySecret.isEmpty();
    }

    private RazorpayOrderResponse buildOrderResponse(String orderId, Booking booking) {
        return RazorpayOrderResponse.builder()
                .orderId(orderId)
                .keyId(isMockMode() ? "rzp_test_placeholder_key" : razorpayKeyId)
                .amount(booking.getTotalAmount())
                .amountInPaise(Math.round(booking.getTotalAmount() * 100))
                .currency("INR")
                .bookingId(booking.getId())
                .bookingReference(booking.getBookingReference())
                .build();
    }

    private String calculateHmacSha256(String data, String secret) throws SignatureException {
        try {
            SecretKeySpec signingKey = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(signingKey);
            byte[] rawHmac = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            
            StringBuilder hexString = new StringBuilder();
            for (byte b : rawHmac) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new SignatureException("Failed to calculate HMAC-SHA256 signature : " + e.getMessage());
        }
    }
}
