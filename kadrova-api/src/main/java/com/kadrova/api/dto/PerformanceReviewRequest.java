package com.kadrova.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record PerformanceReviewRequest(
        @NotBlank @Email String employeeEmail,
        @NotBlank String reviewCycle,
        @NotBlank String managerNotes,
        @NotBlank String kpiSummary
) {
}