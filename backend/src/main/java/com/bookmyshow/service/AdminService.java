package com.bookmyshow.service;

import com.bookmyshow.dto.AdminDashboardStats;
import com.bookmyshow.entity.Booking;
import com.bookmyshow.entity.Payment;
import com.bookmyshow.entity.User;

import java.util.List;

public interface AdminService {
    AdminDashboardStats getDashboardStats();
    List<User> getAllUsers();
    List<Booking> getAllBookings();
    List<Payment> getAllPayments();
}
