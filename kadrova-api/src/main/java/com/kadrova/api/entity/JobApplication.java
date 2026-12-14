package com.kadrova.api.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "job_applications")
public class JobApplication {

    public enum ApplicantType {
        GUEST_APPLICANT,
        EMPLOYEE_APPLICANT,
        REFERRED_CANDIDATE
    }

    public enum ReferralStatus {
        NOT_REFERRED,
        REFERRED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "job_id", nullable = false)
    private Long jobId;

    @Enumerated(EnumType.STRING)
    @Column(name = "applicant_type", nullable = false, length = 30)
    private ApplicantType applicantType;

    @Column(name = "applicant_user_id")
    private Long applicantUserId;

    @Column(name = "candidate_name", nullable = false, length = 150)
    private String candidateName;

    @Column(name = "candidate_email", nullable = false, length = 150)
    private String candidateEmail;

    @Column(name = "resume_text", nullable = false, columnDefinition = "TEXT")
    private String resumeText;

    @Enumerated(EnumType.STRING)
    @Column(name = "referral_status", nullable = false, length = 20)
    private ReferralStatus referralStatus = ReferralStatus.NOT_REFERRED;

    @Column(name = "referred_by_employee_id")
    private Long referredByEmployeeId;

    @Column(name = "referred_by_employee_name", length = 150)
    private String referredByEmployeeName;

    @Column(name = "referred_by_employee_email", length = 150)
    private String referredByEmployeeEmail;

    @Column(name = "vector_similarity")
    private Double vectorSimilarity;

    @Column(name = "match_score")
    private Integer matchScore;

    @Column(name = "matched_skills", columnDefinition = "TEXT")
    private String matchedSkills;

    @Column(name = "missing_skills", columnDefinition = "TEXT")
    private String missingSkills;

    @Column(name = "ats_summary", columnDefinition = "TEXT")
    private String atsSummary;

    @Column(name = "evaluated_at")
    private Instant evaluatedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getJobId() { return jobId; }
    public void setJobId(Long jobId) { this.jobId = jobId; }
    public ApplicantType getApplicantType() { return applicantType; }
    public void setApplicantType(ApplicantType applicantType) { this.applicantType = applicantType; }
    public Long getApplicantUserId() { return applicantUserId; }
    public void setApplicantUserId(Long applicantUserId) { this.applicantUserId = applicantUserId; }
    public String getCandidateName() { return candidateName; }
    public void setCandidateName(String candidateName) { this.candidateName = candidateName; }
    public String getCandidateEmail() { return candidateEmail; }
    public void setCandidateEmail(String candidateEmail) { this.candidateEmail = candidateEmail; }
    public String getResumeText() { return resumeText; }
    public void setResumeText(String resumeText) { this.resumeText = resumeText; }
    public ReferralStatus getReferralStatus() { return referralStatus; }
    public void setReferralStatus(ReferralStatus referralStatus) { this.referralStatus = referralStatus; }
    public Long getReferredByEmployeeId() { return referredByEmployeeId; }
    public void setReferredByEmployeeId(Long referredByEmployeeId) { this.referredByEmployeeId = referredByEmployeeId; }
    public String getReferredByEmployeeName() { return referredByEmployeeName; }
    public void setReferredByEmployeeName(String referredByEmployeeName) { this.referredByEmployeeName = referredByEmployeeName; }
    public String getReferredByEmployeeEmail() { return referredByEmployeeEmail; }
    public void setReferredByEmployeeEmail(String referredByEmployeeEmail) { this.referredByEmployeeEmail = referredByEmployeeEmail; }
    public Double getVectorSimilarity() { return vectorSimilarity; }
    public void setVectorSimilarity(Double vectorSimilarity) { this.vectorSimilarity = vectorSimilarity; }
    public Integer getMatchScore() { return matchScore; }
    public void setMatchScore(Integer matchScore) { this.matchScore = matchScore; }
    public String getMatchedSkills() { return matchedSkills; }
    public void setMatchedSkills(String matchedSkills) { this.matchedSkills = matchedSkills; }
    public String getMissingSkills() { return missingSkills; }
    public void setMissingSkills(String missingSkills) { this.missingSkills = missingSkills; }
    public String getAtsSummary() { return atsSummary; }
    public void setAtsSummary(String atsSummary) { this.atsSummary = atsSummary; }
    public Instant getEvaluatedAt() { return evaluatedAt; }
    public void setEvaluatedAt(Instant evaluatedAt) { this.evaluatedAt = evaluatedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
