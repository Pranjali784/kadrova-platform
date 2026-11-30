package com.kadrova.api.dto;

import java.util.List;

public record PerformanceReviewResponse(
        String employeeEmail,
        String employeeName,
        String reviewCycle,
        String calibratedRating,
        String executiveSummary,
        List<String> keyStrengths,
        List<String> growthAreas,
        List<String> nextQuarterOkrs
) {
}