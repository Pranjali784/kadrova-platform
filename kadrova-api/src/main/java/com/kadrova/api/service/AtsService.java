package com.kadrova.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kadrova.api.dto.ApplicationResponse;
import com.kadrova.api.dto.ApplyJobRequest;
import com.kadrova.api.dto.CreateJobRequest;
import com.kadrova.api.dto.ReferralRequest;
import com.kadrova.api.entity.JobApplication;
import com.kadrova.api.entity.JobPosting;
import com.kadrova.api.entity.Role;
import com.kadrova.api.entity.User;
import com.kadrova.api.repository.JobApplicationRepository;
import com.kadrova.api.repository.JobPostingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AtsService {

    private final JobPostingRepository jobPostingRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final AtsVectorStore atsVectorStore;
    private final GeminiClient geminiClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AtsService(
            JobPostingRepository jobPostingRepository,
            JobApplicationRepository jobApplicationRepository,
            AtsVectorStore atsVectorStore,
            GeminiClient geminiClient
    ) {
        this.jobPostingRepository = jobPostingRepository;
        this.jobApplicationRepository = jobApplicationRepository;
        this.atsVectorStore = atsVectorStore;
        this.geminiClient = geminiClient;
    }

    public JobPosting createJob(CreateJobRequest req) {
        if (req.title() == null || req.title().isBlank() || req.description() == null || req.description().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Title and description are required");
        }
        JobPosting job = new JobPosting();
        job.setTitle(req.title().trim());
        job.setDepartment(req.department() != null && !req.department().isBlank() ? req.department().trim() : "Engineering");
        job.setLocation(req.location() != null && !req.location().isBlank() ? req.location().trim().toUpperCase() : "BENGALURU");
        job.setVisibility(req.visibility() != null ? req.visibility() : JobPosting.Visibility.EXTERNAL);
        job.setRequiredSkills(req.requiredSkills() != null ? req.requiredSkills().trim() : "");
        job.setDescription(req.description().trim());
        job.setActive(true);
        return jobPostingRepository.save(job);
    }

    public List<JobPosting> listJobsForUser(User currentUser, String location) {
        boolean hasLocation = location != null && !location.isBlank();
        if (currentUser == null || currentUser.getRole() == Role.GUEST) {
            return hasLocation
                    ? jobPostingRepository.findByActiveTrueAndVisibilityAndLocationIgnoreCase(JobPosting.Visibility.EXTERNAL, location.trim())
                    : jobPostingRepository.findByActiveTrueAndVisibility(JobPosting.Visibility.EXTERNAL);
        }
        return hasLocation
                ? jobPostingRepository.findByActiveTrueAndLocationIgnoreCase(location.trim())
                : jobPostingRepository.findByActiveTrue();
    }

    public ApplicationResponse applyToJob(Long jobId, ApplyJobRequest req, User currentUser) {
        JobPosting job = jobPostingRepository.findById(jobId)
                .filter(JobPosting::isActive)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Active job posting not found"));

        Role role = (currentUser != null) ? currentUser.getRole() : Role.GUEST;
        if (role == Role.GUEST && job.getVisibility() != JobPosting.Visibility.EXTERNAL) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Guests can only apply to external career portal jobs");
        }

        JobApplication app = new JobApplication();
        app.setJobId(job.getId());
        app.setCandidateName(req.candidateName().trim());
        app.setCandidateEmail(req.candidateEmail().trim());
        app.setResumeText(req.resumeText().trim());
        app.setReferralStatus(JobApplication.ReferralStatus.NOT_REFERRED);

        if (currentUser != null && role != Role.GUEST) {
            app.setApplicantType(JobApplication.ApplicantType.EMPLOYEE_APPLICANT);
            app.setApplicantUserId(currentUser.getId());
        } else {
            app.setApplicantType(JobApplication.ApplicantType.GUEST_APPLICANT);
        }

        JobApplication saved = jobApplicationRepository.save(app);
        indexResumeVector(saved, job);
        return toResponse(saved, job);
    }

    public ApplicationResponse submitReferral(ReferralRequest req, User referrer) {
        if (referrer == null || referrer.getRole() == Role.GUEST) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only authenticated employees or HR can submit referrals");
        }

        JobPosting job = jobPostingRepository.findById(req.jobId())
                .filter(JobPosting::isActive)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Active job posting not found"));

        JobApplication app = new JobApplication();
        app.setJobId(job.getId());
        app.setApplicantType(JobApplication.ApplicantType.REFERRED_CANDIDATE);
        app.setCandidateName(req.candidateName().trim());
        app.setCandidateEmail(req.candidateEmail().trim());
        app.setResumeText(req.resumeText().trim());
        app.setReferralStatus(JobApplication.ReferralStatus.REFERRED);
        app.setReferredByEmployeeId(referrer.getId());
        app.setReferredByEmployeeName(referrer.getFullName());
        app.setReferredByEmployeeEmail(referrer.getEmail());

        JobApplication saved = jobApplicationRepository.save(app);
        indexResumeVector(saved, job);
        return toResponse(saved, job);
    }

    public List<ApplicationResponse> getMyReferrals(User currentUser) {
        if (currentUser == null || currentUser.getRole() == Role.GUEST) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }
        Map<Long, JobPosting> jobMap = jobPostingRepository.findAll().stream()
                .collect(Collectors.toMap(JobPosting::getId, j -> j));

        return jobApplicationRepository.findByReferredByEmployeeIdOrderByCreatedAtDesc(currentUser.getId())
                .stream()
                .map(app -> toResponse(app, jobMap.get(app.getJobId())))
                .toList();
    }

    public ApplicationResponse evaluateApplication(Long applicationId) {
        JobApplication app = jobApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        JobPosting job = jobPostingRepository.findById(app.getJobId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Associated job posting not found"));

        float[] jobVec = geminiClient.embed(buildJobEmbeddingText(job));
        Double similarity = atsVectorStore.computeSimilarityToJob(app.getId(), jobVec);
        if (similarity == null) {
            float[] resumeVec = geminiClient.embed(app.getResumeText());
            atsVectorStore.upsertApplicationVector(app.getId(), job.getId(), job.getLocation(), app.getResumeText(), resumeVec);
            similarity = atsVectorStore.computeSimilarityToJob(app.getId(), jobVec);
        }
        app.setVectorSimilarity(similarity);

        String prompt = """
                You are an enterprise technical recruiter and AI ATS evaluator.
                Evaluate the candidate resume against the job posting and respond ONLY with valid JSON (no markdown fences):
                {
                  "matchScore": <integer from 0 to 100>,
                  "matchedSkills": "<comma-separated matched skills>",
                  "missingSkills": "<comma-separated missing or weak skills>",
                  "atsSummary": "<concise 2-3 sentence evaluation including fit and referral/application context>"
                }

                JOB POSTING:
                Title: %s
                Department: %s
                Location: %s
                Required Skills: %s
                Description: %s

                APPLICATION / REFERRAL STATUS: %s (Referred By: %s)

                CANDIDATE RESUME:
                %s
                """.formatted(
                job.getTitle(),
                job.getDepartment(),
                job.getLocation(),
                job.getRequiredSkills(),
                job.getDescription(),
                app.getReferralStatus(),
                app.getReferredByEmployeeName() != null ? app.getReferredByEmployeeName() : "N/A",
                app.getResumeText()
        );

        String rawReply = geminiClient.generate(prompt).trim();
        String cleanedJson = stripMarkdownFences(rawReply);

        try {
            JsonNode node = objectMapper.readTree(cleanedJson);
            int score = Math.max(0, Math.min(100, node.path("matchScore").asInt(0)));
            app.setMatchScore(score);
            app.setMatchedSkills(node.path("matchedSkills").asText(""));
            app.setMissingSkills(node.path("missingSkills").asText(""));
            app.setAtsSummary(node.path("atsSummary").asText(rawReply));
        } catch (Exception e) {
            app.setMatchScore(50);
            app.setMatchedSkills("");
            app.setMissingSkills("");
            app.setAtsSummary(rawReply);
        }

        app.setEvaluatedAt(Instant.now());
        JobApplication saved = jobApplicationRepository.save(app);
        return toResponse(saved, job);
    }

    public List<ApplicationResponse> getAtsReport(Long jobId, JobApplication.ReferralStatus referralStatus, boolean rankByVector) {
        Map<Long, JobPosting> jobMap = jobPostingRepository.findAll().stream()
                .collect(Collectors.toMap(JobPosting::getId, j -> j));

        List<JobApplication> apps;
        if (jobId != null && referralStatus != null) {
            apps = jobApplicationRepository.findByJobIdAndReferralStatusOrderByMatchScoreDescCreatedAtDesc(jobId, referralStatus);
        } else if (jobId != null) {
            apps = jobApplicationRepository.findByJobIdOrderByMatchScoreDescCreatedAtDesc(jobId);
        } else if (referralStatus != null) {
            apps = jobApplicationRepository.findByReferralStatusOrderByMatchScoreDescCreatedAtDesc(referralStatus);
        } else {
            apps = jobApplicationRepository.findAllByOrderByMatchScoreDescCreatedAtDesc();
        }

        if (rankByVector && jobId != null && jobMap.containsKey(jobId) && !apps.isEmpty()) {
            float[] jobVec = geminiClient.embed(buildJobEmbeddingText(jobMap.get(jobId)));
            List<Long> rankedIds = atsVectorStore.rankApplicationIdsByJobSimilarity(jobId, jobVec, 100);
            Map<Long, Integer> rankOrder = new HashMap<>();
            for (int i = 0; i < rankedIds.size(); i++) {
                rankOrder.put(rankedIds.get(i), i);
            }
            apps = apps.stream()
                    .sorted(Comparator.comparingInt(a -> rankOrder.getOrDefault(a.getId(), Integer.MAX_VALUE)))
                    .toList();
        } else {
            apps = apps.stream()
                    .sorted(Comparator.comparing(
                            JobApplication::getMatchScore,
                            Comparator.nullsLast(Comparator.reverseOrder())
                    ).thenComparing(JobApplication::getCreatedAt, Comparator.reverseOrder()))
                    .toList();
        }

        return apps.stream()
                .map(a -> toResponse(a, jobMap.get(a.getJobId())))
                .toList();
    }

    private void indexResumeVector(JobApplication app, JobPosting job) {
        try {
            float[] vec = geminiClient.embed(app.getResumeText());
            atsVectorStore.upsertApplicationVector(app.getId(), job.getId(), job.getLocation(), app.getResumeText(), vec);
        } catch (Exception e) {
            System.out.println("Warning: Failed to index resume vector for application " + app.getId() + ": " + e.getMessage());
        }
    }

    private String buildJobEmbeddingText(JobPosting job) {
        return job.getTitle() + " | " + job.getDepartment() + " | " + job.getLocation()
                + " | Skills: " + job.getRequiredSkills() + " | " + job.getDescription();
    }

    private String stripMarkdownFences(String text) {
        String s = text.trim();
        if (s.startsWith("```json")) {
            s = s.substring(7).trim();
        } else if (s.startsWith("```")) {
            s = s.substring(3).trim();
        }
        if (s.endsWith("```")) {
            s = s.substring(0, s.length() - 3).trim();
        }
        return s;
    }

    private ApplicationResponse toResponse(JobApplication app, JobPosting job) {
        String title = job != null ? job.getTitle() : "Unknown Job";
        String loc = job != null ? job.getLocation() : "UNKNOWN";
        String vis = job != null ? job.getVisibility().name() : "UNKNOWN";
        return ApplicationResponse.from(app, title, loc, vis);
    }
}