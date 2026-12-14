package com.kadrova.api.dto;

import com.kadrova.api.entity.JobPosting;

public record CreateJobRequest(
        String title,
        String department,
        String location,
        JobPosting.Visibility visibility,
        String requiredSkills,
        String description
) {}
