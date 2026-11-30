package com.kadrova.api.dto;

import java.util.List;

public record AiCandidateEvaluation(
        String candidateName,
        String candidateEmail,
        int matchScore,
        String recommendation,
        List<String> matchedSkills,
        List<String> missingSkills,
        String summary
) {
}