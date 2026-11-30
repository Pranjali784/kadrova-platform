package com.kadrova.api.service;

import com.kadrova.api.dto.*;
import com.kadrova.api.entity.Employee;
import com.kadrova.api.entity.OnboardingPlan;
import com.kadrova.api.repository.EmployeeRepository;
import com.kadrova.api.repository.OnboardingPlanRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AiHrWorkflowService {

    private final ChatClient chatClient;
    private final EmployeeLookupTools employeeLookupTools;
    private final EmployeeRepository employeeRepository;
    private final OnboardingPlanRepository onboardingPlanRepository;

    public AiHrWorkflowService(ChatClient.Builder chatClientBuilder,
                               EmployeeLookupTools employeeLookupTools,
                               EmployeeRepository employeeRepository,
                               OnboardingPlanRepository onboardingPlanRepository) {
        this.chatClient = chatClientBuilder.build();
        this.employeeLookupTools = employeeLookupTools;
        this.employeeRepository = employeeRepository;
        this.onboardingPlanRepository = onboardingPlanRepository;
    }

    public OnboardingPlan generateOnboardingPlan(OnboardingPlanRequest request, Employee hrUser) {
        Employee targetEmployee = employeeRepository.findByEmail(request.employeeEmail())
                .orElseThrow(() -> new IllegalArgumentException("Employee not found: " + request.employeeEmail()));

        String hrProfileContext = employeeLookupTools.getEmployeeProfileByEmail(request.employeeEmail());

        String prompt = """
                You are Kadrova's Enterprise People Operations Architect.
                Generate a practical, role-specific 30-60-90 day onboarding plan tailored to the employee's profile, office location, and team focus notes.

                Employee HR Profile:
                {hrProfileContext}

                Team & Tech Stack Focus Notes:
                {teamFocusNotes}

                Rules:
                - Provide 3 to 4 concrete, actionable milestones per phase.
                - Include location-specific compliance/IT setup items in buddyAndComplianceChecklist.
                - Output strict valid JSON only. Never abbreviate arrays or use placeholders.
                """;

        AiOnboardingPlanOutput aiOutput = chatClient.prompt()
                .user(u -> u.text(prompt)
                        .param("hrProfileContext", hrProfileContext)
                        .param("teamFocusNotes", request.teamFocusNotes()))
                .call()
                .entity(AiOnboardingPlanOutput.class);

        OnboardingPlan plan = new OnboardingPlan();
        plan.setEmployeeEmail(targetEmployee.getEmail());
        plan.setEmployeeName(targetEmployee.getFullName());
        plan.setDesignation(targetEmployee.getDesignation());
        plan.setLocation(targetEmployee.getLocation());
        plan.setFirst30DaysGoals(String.join("\n", aiOutput.first30DaysGoals()));
        plan.setDays31To60Goals(String.join("\n", aiOutput.days31To60Goals()));
        plan.setDays61To90Goals(String.join("\n", aiOutput.days61To90Goals()));
        plan.setBuddyAndComplianceChecklist(String.join("\n", aiOutput.buddyAndComplianceChecklist()));
        plan.setGeneratedBy(hrUser.getEmail());

        return onboardingPlanRepository.save(plan);
    }

    public List<OnboardingPlan> getOnboardingPlansForEmployee(String email) {
        return onboardingPlanRepository.findByEmployeeEmailIgnoreCaseOrderByCreatedAtDesc(email);
    }

    public PerformanceReviewResponse synthesizePerformanceReview(PerformanceReviewRequest request) {
        String hrProfileContext = employeeLookupTools.getEmployeeProfileByEmail(request.employeeEmail());

        String prompt = """
                You are Kadrova's Principal HR Calibration Partner.
                Synthesize the manager's raw notes and KPI metrics into a fair, objective performance review using the employee's official HR profile.

                Employee HR Profile:
                {hrProfileContext}

                Review Cycle: {reviewCycle}
                Manager Raw Notes: {managerNotes}
                KPI & Delivery Metrics: {kpiSummary}

                Rules:
                - calibratedRating must be one of: EXCEEDS_EXPECTATIONS, MEETS_EXPECTATIONS, NEEDS_IMPROVEMENT.
                - executiveSummary must be 2-3 clear sentences suitable for official HR records.
                - Provide 3 keyStrengths, 2 constructive growthAreas, and 3 measurable nextQuarterOkrs.
                - Output strict valid JSON only. Never abbreviate arrays or use placeholders.
                """;

        return chatClient.prompt()
                .user(u -> u.text(prompt)
                        .param("hrProfileContext", hrProfileContext)
                        .param("reviewCycle", request.reviewCycle())
                        .param("managerNotes", request.managerNotes())
                        .param("kpiSummary", request.kpiSummary()))
                .call()
                .entity(PerformanceReviewResponse.class);
    }
}