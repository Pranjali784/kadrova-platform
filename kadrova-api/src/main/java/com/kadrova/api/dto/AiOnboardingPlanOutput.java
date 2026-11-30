package com.kadrova.api.dto;

import java.util.List;

public record AiOnboardingPlanOutput(
        List<String> first30DaysGoals,
        List<String> days31To60Goals,
        List<String> days61To90Goals,
        List<String> buddyAndComplianceChecklist
) {
}