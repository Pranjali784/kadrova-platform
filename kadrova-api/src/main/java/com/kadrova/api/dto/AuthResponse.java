package com.kadrova.api.dto;

public record AuthResponse(
        String token,
        String email,
        String fullName,
        String role
) {}