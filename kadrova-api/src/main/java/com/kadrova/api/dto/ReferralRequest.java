package com.kadrova.api.dto;

public record ReferralRequest(
        Long jobId,
        String candidateName,
        String candidateEmail,
        String resumeText
) {}
