package com.kadrova.api.repository;

import com.kadrova.api.entity.OnboardingPlan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OnboardingPlanRepository extends JpaRepository<OnboardingPlan, Long> {
    List<OnboardingPlan> findByEmployeeEmailIgnoreCaseOrderByCreatedAtDesc(String employeeEmail);
}