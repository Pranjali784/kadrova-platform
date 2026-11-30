package com.kadrova.api.dto;

import jakarta.validation.constraints.NotBlank;

public record PolicyChatRequest(
        @NotBlank String question
) {}