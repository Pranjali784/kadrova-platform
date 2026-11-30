package com.kadrova.api.dto;

import jakarta.validation.constraints.NotBlank;

public record PolicyTextRequest(
        @NotBlank String title,
        @NotBlank String category,  // e.g., Leave, Remote Work, Expenses
        @NotBlank String location,  // e.g., Bengaluru, US, GLOBAL
        @NotBlank String content
) {}