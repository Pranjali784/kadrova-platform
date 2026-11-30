package com.kadrova.api.controller;

import com.kadrova.api.dto.ResumeScreeningResponse;
import com.kadrova.api.entity.Employee;
import com.kadrova.api.service.ResumeScreeningService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/v1/recruitment")
public class ResumeScreeningController {

    private final ResumeScreeningService screeningService;

    public ResumeScreeningController(ResumeScreeningService screeningService) {
        this.screeningService = screeningService;
    }

    @PostMapping(value = "/screen", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<ResumeScreeningResponse> screenCandidateResume(
            @RequestParam("resume") MultipartFile resume,
            @RequestParam("jobTitle") String jobTitle,
            @RequestParam("jobDescription") String jobDescription,
            @AuthenticationPrincipal Employee currentUser
    ) throws IOException {
        return ResponseEntity.ok(
                screeningService.screenPdfResume(resume, jobTitle, jobDescription, currentUser)
        );
    }

    @GetMapping("/candidates")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<List<ResumeScreeningResponse>> getCandidatesByJob(
            @RequestParam("jobTitle") String jobTitle
    ) {
        return ResponseEntity.ok(screeningService.getRankedCandidates(jobTitle));
    }
}