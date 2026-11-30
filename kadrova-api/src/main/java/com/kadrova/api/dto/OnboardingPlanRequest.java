package com.kadrova.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record OnboardingPlanRequest(
        @NotBlank @Email String employeeEmail,
        @NotBlank String teamFocusNotes
) {
}