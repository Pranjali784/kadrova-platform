package com.kadrova.api.controller;

import com.kadrova.api.dto.OnboardingPlanRequest;
import com.kadrova.api.dto.PerformanceReviewRequest;
import com.kadrova.api.dto.PerformanceReviewResponse;
import com.kadrova.api.entity.Employee;
import com.kadrova.api.entity.OnboardingPlan;
import com.kadrova.api.service.AiHrWorkflowService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/ai-hr")
public class AiHrWorkflowController {

    private final AiHrWorkflowService workflowService;

    public AiHrWorkflowController(AiHrWorkflowService workflowService) {
        this.workflowService = workflowService;
    }

    @PostMapping("/onboarding-plan")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<OnboardingPlan> createOnboardingPlan(
            @Valid @RequestBody OnboardingPlanRequest request,
            @AuthenticationPrincipal Employee currentUser
    ) {
        return ResponseEntity.ok(workflowService.generateOnboardingPlan(request, currentUser));
    }

    @GetMapping("/onboarding-plan")
    public ResponseEntity<List<OnboardingPlan>> getOnboardingPlans(
            @RequestParam("employeeEmail") String employeeEmail
    ) {
        return ResponseEntity.ok(workflowService.getOnboardingPlansForEmployee(employeeEmail));
    }

    @PostMapping("/performance-review")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<PerformanceReviewResponse> generatePerformanceReview(
            @Valid @RequestBody PerformanceReviewRequest request
    ) {
        return ResponseEntity.ok(workflowService.synthesizePerformanceReview(request));
    }
}