package com.kadrova.api.controller;

import com.kadrova.api.dto.ApplicationResponse;
import com.kadrova.api.entity.JobApplication;
import com.kadrova.api.service.AtsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/ats")
@PreAuthorize("hasRole('HR_MANAGER')")
public class AtsController {

    private final AtsService atsService;

    public AtsController(AtsService atsService) {
        this.atsService = atsService;
    }

    @PostMapping("/evaluate/{applicationId}")
    public ResponseEntity<ApplicationResponse> evaluate(@PathVariable Long applicationId) {
        return ResponseEntity.ok(atsService.evaluateApplication(applicationId));
    }

    @GetMapping("/report")
    public ResponseEntity<List<ApplicationResponse>> report(
            @RequestParam(required = false) Long jobId,
            @RequestParam(required = false) JobApplication.ReferralStatus referralStatus,
            @RequestParam(defaultValue = "false") boolean rankByVector
    ) {
        return ResponseEntity.ok(atsService.getAtsReport(jobId, referralStatus, rankByVector));
    }
}
