package com.kadrova.api.repository;

import com.kadrova.api.entity.ResumeScreening;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ResumeScreeningRepository extends JpaRepository<ResumeScreening, Long> {
    List<ResumeScreening> findByJobTitleIgnoreCaseOrderByMatchScoreDesc(String jobTitle);
}