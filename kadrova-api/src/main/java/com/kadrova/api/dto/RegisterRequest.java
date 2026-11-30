package com.kadrova.api.dto;

import com.kadrova.api.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record RegisterRequest(
        @NotBlank String fullName,
        @Email @NotBlank String email,
        @NotBlank String password,
        @NotBlank String department,
        @NotBlank String location,
        @NotBlank String designation,
        @NotNull Role role
) {}