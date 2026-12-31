package com.veylora.repository;

import com.veylora.entity.EligibilityRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EligibilityRuleRepository extends JpaRepository<EligibilityRule, Long> {
    List<EligibilityRule> findByActiveTrueOrderByPriorityAsc();
    List<EligibilityRule> findAllByOrderByPriorityAsc();
    Optional<EligibilityRule> findByRuleCode(String ruleCode);
}
