package com.bookmyshow.service.impl;

import com.bookmyshow.dto.AuthRequest;
import com.bookmyshow.dto.AuthResponse;
import com.bookmyshow.dto.RegisterRequest;
import com.bookmyshow.dto.UserDto;
import com.bookmyshow.entity.Role;
import com.bookmyshow.entity.User;
import com.bookmyshow.exception.BadRequestException;
import com.bookmyshow.repository.UserRepository;
import com.bookmyshow.security.JwtTokenProvider;
import com.bookmyshow.security.UserDetailsImpl;
import com.bookmyshow.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered!");
        }

        // Developer helper: Automatically grant ADMIN role to email addresses containing "admin"
        Role role = request.getEmail().toLowerCase().contains("admin") ? Role.ADMIN : Role.USER;

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .build();

        userRepository.save(user);

        // Auto-login the user after registration
        return authenticateAndBuildResponse(request.getEmail(), request.getPassword());
    }

    @Override
    public AuthResponse login(AuthRequest request) {
        return authenticateAndBuildResponse(request.getEmail(), request.getPassword());
    }

    private AuthResponse authenticateAndBuildResponse(String email, String password) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, password)
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);
        UserDetailsImpl userPrincipal = (UserDetailsImpl) authentication.getPrincipal();

        UserDto userDto = UserDto.builder()
                .id(userPrincipal.getId())
                .name(userPrincipal.getName())
                .email(userPrincipal.getEmail())
                .phone(userPrincipal.getPhone())
                .role(Role.valueOf(userPrincipal.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "")))
                .build();

        return AuthResponse.builder()
                .token(jwt)
                .user(userDto)
                .build();
    }
}
