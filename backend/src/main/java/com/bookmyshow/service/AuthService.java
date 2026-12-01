package com.bookmyshow.service;

import com.bookmyshow.dto.AuthRequest;
import com.bookmyshow.dto.AuthResponse;
import com.bookmyshow.dto.RegisterRequest;

public interface AuthService {
    AuthResponse login(AuthRequest request);
    AuthResponse register(RegisterRequest request);
}
