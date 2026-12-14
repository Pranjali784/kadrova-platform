package com.kadrova.api.dto;

public record ApplyJobRequest(
        String candidateName,
        String candidateEmail,
        String resumeText
) {}
