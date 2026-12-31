package com.veylora.repository;

import com.veylora.entity.RewardRule;
import com.veylora.enums.ApprovalTierName;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RewardRuleRepository extends JpaRepository<RewardRule, Long> {
    Optional<RewardRule> findByCardTierAndActiveTrue(ApprovalTierName cardTier);
}
