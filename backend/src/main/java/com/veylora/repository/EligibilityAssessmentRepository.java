package com.veylora.repository;

import com.veylora.entity.EligibilityAssessment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EligibilityAssessmentRepository extends JpaRepository<EligibilityAssessment, Long> {
    Page<EligibilityAssessment> findByUserIdOrderByAssessedAtDesc(Long userId, Pageable pageable);
    Optional<EligibilityAssessment> findTopByApplicationIdOrderByAssessedAtDesc(Long applicationId);
    Optional<EligibilityAssessment> findTopByApplicationReferenceAndUserIdOrderByAssessedAtDesc(String reference, Long userId);
    Optional<EligibilityAssessment> findTopByUserIdOrderByAssessedAtDesc(Long userId);
}
