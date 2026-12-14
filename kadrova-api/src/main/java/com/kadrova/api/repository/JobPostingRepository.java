package com.kadrova.api.repository;

import com.kadrova.api.entity.JobPosting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobPostingRepository extends JpaRepository<JobPosting, Long> {
    List<JobPosting> findByActiveTrueAndVisibility(JobPosting.Visibility visibility);
    List<JobPosting> findByActiveTrueAndVisibilityAndLocationIgnoreCase(JobPosting.Visibility visibility, String location);
    List<JobPosting> findByActiveTrue();
    List<JobPosting> findByActiveTrueAndLocationIgnoreCase(String location);
}
