package com.kadrova.api.dto;

import java.time.LocalDateTime;
import java.util.List;

public record ResumeScreeningResponse(
        Long screeningId,
        String jobTitle,
        String candidateName,
        String candidateEmail,
        int matchScore,
        String recommendation,
        List<String> matchedSkills,
        List<String> missingSkills,
        String summary,
        String screenedBy,
        LocalDateTime screenedAt
) {
}