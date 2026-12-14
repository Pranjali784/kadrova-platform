package com.kadrova.api.dto;

import com.kadrova.api.entity.JobApplication;
import java.time.Instant;

public record ApplicationResponse(
        Long id,
        Long jobId,
        String jobTitle,
        String jobLocation,
        String jobVisibility,
        JobApplication.ApplicantType applicantType,
        String candidateName,
        String candidateEmail,
        JobApplication.ReferralStatus referralStatus,
        Long referredByEmployeeId,
        String referredByEmployeeName,
        String referredByEmployeeEmail,
        Double vectorSimilarity,
        Integer matchScore,
        String matchedSkills,
        String missingSkills,
        String atsSummary,
        Instant evaluatedAt,
        Instant createdAt
) {
    public static ApplicationResponse from(JobApplication app, String jobTitle, String jobLocation, String jobVisibility) {
        return new ApplicationResponse(
                app.getId(),
                app.getJobId(),
                jobTitle,
                jobLocation,
                jobVisibility,
                app.getApplicantType(),
                app.getCandidateName(),
                app.getCandidateEmail(),
                app.getReferralStatus(),
                app.getReferredByEmployeeId(),
                app.getReferredByEmployeeName(),
                app.getReferredByEmployeeEmail(),
                app.getVectorSimilarity(),
                app.getMatchScore(),
                app.getMatchedSkills(),
                app.getMissingSkills(),
                app.getAtsSummary(),
                app.getEvaluatedAt(),
                app.getCreatedAt()
        );
    }
}
