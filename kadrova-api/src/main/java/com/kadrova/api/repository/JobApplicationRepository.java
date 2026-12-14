package com.kadrova.api.repository;

import com.kadrova.api.entity.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    List<JobApplication> findByReferredByEmployeeIdOrderByCreatedAtDesc(Long referredByEmployeeId);
    List<JobApplication> findByJobIdOrderByMatchScoreDescCreatedAtDesc(Long jobId);
    List<JobApplication> findByReferralStatusOrderByMatchScoreDescCreatedAtDesc(JobApplication.ReferralStatus referralStatus);
    List<JobApplication> findByJobIdAndReferralStatusOrderByMatchScoreDescCreatedAtDesc(Long jobId, JobApplication.ReferralStatus referralStatus);
    List<JobApplication> findAllByOrderByMatchScoreDescCreatedAtDesc();
}
