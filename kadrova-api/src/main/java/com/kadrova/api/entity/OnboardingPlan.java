package com.kadrova.api.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "kadrova_onboarding_plans")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OnboardingPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String employeeEmail;

    @Column(nullable = false)
    private String employeeName;

    private String designation;

    private String location;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String first30DaysGoals;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String days31To60Goals;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String days61To90Goals;

    @Column(columnDefinition = "TEXT")
    private String buddyAndComplianceChecklist;

    private String generatedBy;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }


    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public void setGeneratedBy(String generatedBy) {
        this.generatedBy = generatedBy;
    }

    public void setBuddyAndComplianceChecklist(String buddyAndComplianceChecklist) {
        this.buddyAndComplianceChecklist = buddyAndComplianceChecklist;
    }

    public void setDays61To90Goals(String days61To90Goals) {
        this.days61To90Goals = days61To90Goals;
    }

    public void setDays31To60Goals(String days31To60Goals) {
        this.days31To60Goals = days31To60Goals;
    }

    public void setFirst30DaysGoals(String first30DaysGoals) {
        this.first30DaysGoals = first30DaysGoals;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public void setEmployeeName(String employeeName) {
        this.employeeName = employeeName;
    }

    public void setEmployeeEmail(String employeeEmail) {
        this.employeeEmail = employeeEmail;
    }

    public void setId(Long id) {
        this.id = id;
    }
}