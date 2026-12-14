package com.kadrova.api.controller;

import com.kadrova.api.entity.Role;
import com.kadrova.api.entity.User;
import com.kadrova.api.repository.UserRepository;
import com.kadrova.api.security.JwtService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public record LoginRequest(String email, String password) {}
    public record RegisterGuestRequest(String fullName, String email, String password) {}

    @PostMapping("/register-guest")
    public ResponseEntity<?> registerGuest(@RequestBody RegisterGuestRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email already registered"));
        }
        User guest = new User(
                req.fullName(),
                req.email().toLowerCase(),
                passwordEncoder.encode(req.password()),
                Role.GUEST,
                "EXTERNAL"
        );
        userRepository.save(guest);
        return ResponseEntity.ok(Map.of(
                "token", jwtService.generateToken(guest),
                "email", guest.getEmail(),
                "fullName", guest.getFullName(),
                "role", guest.getRole().name(),
                "location", guest.getLocation()
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        return userRepository.findByEmail(req.email().toLowerCase())
                .filter(u -> passwordEncoder.matches(req.password(), u.getPassword()))
                .<ResponseEntity<?>>map(u -> ResponseEntity.ok(Map.of(
                        "token", jwtService.generateToken(u),
                        "email", u.getEmail(),
                        "fullName", u.getFullName(),
                        "role", u.getRole().name(),
                        "location", u.getLocation()
                )))
                .orElse(ResponseEntity.status(401).body(Map.of("error", "Invalid email or password")));
    }
}
