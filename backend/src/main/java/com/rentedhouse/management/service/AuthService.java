package com.rentedhouse.management.service;

import com.rentedhouse.management.dto.UserDTO;
import com.rentedhouse.management.dto.request.LoginRequest;
import com.rentedhouse.management.dto.request.RegisterRequest;
import com.rentedhouse.management.dto.response.AuthResponse;
import com.rentedhouse.management.entity.User;
import com.rentedhouse.management.mapper.EntityMapper;
import com.rentedhouse.management.repository.UserRepository;
import com.rentedhouse.management.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AuthService {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final EntityMapper entityMapper;
    
    @CacheEvict(value = "users", allEntries = true)
    public AuthResponse register(RegisterRequest request) {
        // Check if user already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered");
        }
        
        if (userRepository.existsByPhoneNumber(request.getPhoneNumber())) {
            throw new IllegalArgumentException("Phone number already registered");
        }
        
        // Create new user
        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phoneNumber(request.getPhoneNumber())
                .role(request.getRole())
                .status(User.UserStatus.ACTIVE)
                .aadharNumber(request.getAadharNumber())
                .build();
        
        User savedUser = userRepository.save(user);
        log.info("User registered successfully with email: {}", savedUser.getEmail());
        
        // Generate JWT token
        UserDetails userDetails = userDetailsService.loadUserByUsername(savedUser.getEmail());
        String token = jwtUtil.generateToken(userDetails, savedUser.getId(), savedUser.getRole().name());
        
        UserDTO userDTO = entityMapper.toUserDTO(savedUser);
        
        return AuthResponse.builder()
                .token(token)
                .type("Bearer")
                .user(userDTO)
                .build();
    }
    
    public AuthResponse login(LoginRequest request) {
        // Authenticate user
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));
        
        // Generate JWT token
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtUtil.generateToken(userDetails, user.getId(), user.getRole().name());
        
        UserDTO userDTO = entityMapper.toUserDTO(user);
        
        log.info("User logged in successfully with email: {}", user.getEmail());
        
        return AuthResponse.builder()
                .token(token)
                .type("Bearer")
                .user(userDTO)
                .build();
    }
}

