package com.kadrova.api.controller;

import com.kadrova.api.dto.ApplicationResponse;
import com.kadrova.api.dto.ApplyJobRequest;
import com.kadrova.api.dto.CreateJobRequest;
import com.kadrova.api.entity.JobPosting;
import com.kadrova.api.entity.User;
import com.kadrova.api.service.AtsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/jobs")
public class JobController {

    private final AtsService atsService;

    public JobController(AtsService atsService) {
        this.atsService = atsService;
    }

    @GetMapping
    public ResponseEntity<List<JobPosting>> listJobs(
            @RequestParam(required = false) String location,
            Authentication authentication
    ) {
        User user = (authentication != null && authentication.getPrincipal() instanceof User u) ? u : null;
        return ResponseEntity.ok(atsService.listJobsForUser(user, location));
    }

    @PostMapping
    @PreAuthorize("hasRole('HR_MANAGER')")
    public ResponseEntity<JobPosting> createJob(@RequestBody CreateJobRequest request) {
        return ResponseEntity.ok(atsService.createJob(request));
    }

    @PostMapping("/{jobId}/apply")
    public ResponseEntity<ApplicationResponse> applyToJob(
            @PathVariable Long jobId,
            @RequestBody ApplyJobRequest request,
            Authentication authentication
    ) {
        User user = (authentication != null && authentication.getPrincipal() instanceof User u) ? u : null;
        return ResponseEntity.ok(atsService.applyToJob(jobId, request, user));
    }
}
