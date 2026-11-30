package com.kadrova.api.service;

import com.kadrova.api.dto.AuthResponse;
import com.kadrova.api.dto.LoginRequest;
import com.kadrova.api.dto.RegisterRequest;
import com.kadrova.api.entity.Employee;
import com.kadrova.api.repository.EmployeeRepository;
import com.kadrova.api.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
public class AuthService {

    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(EmployeeRepository employeeRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       AuthenticationManager authenticationManager) {
        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (employeeRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email already registered in Kadrova");
        }

        Employee employee = Employee.builder()
                .fullName(request.fullName())
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .department(request.department())
                .location(request.location())
                .designation(request.designation())
                .role(request.role())
                .active(true)
                .build();

        employeeRepository.save(employee);

        String token = jwtService.generateToken(
                Map.of("role", employee.getRole().name(), "location", employee.getLocation()),
                employee
        );

        return new AuthResponse(token, employee.getEmail(), employee.getFullName(), employee.getRole().name());
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        Employee employee = employeeRepository.findByEmail(request.email())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));

        String token = jwtService.generateToken(
                Map.of("role", employee.getRole().name(), "location", employee.getLocation()),
                employee
        );

        return new AuthResponse(token, employee.getEmail(), employee.getFullName(), employee.getRole().name());
    }
}