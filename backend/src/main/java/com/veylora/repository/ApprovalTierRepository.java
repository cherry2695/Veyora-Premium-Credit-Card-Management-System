package com.veylora.repository;

import com.veylora.entity.ApprovalTier;
import com.veylora.enums.ApprovalTierName;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApprovalTierRepository extends JpaRepository<ApprovalTier, Long> {
    Optional<ApprovalTier> findByTierName(ApprovalTierName tierName);
    List<ApprovalTier> findByActiveTrueOrderByMinEligibilityScoreDesc();
}
