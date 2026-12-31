package com.veylora.repository;

import com.veylora.entity.RewardTransaction;
import com.veylora.enums.RewardTransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RewardTransactionRepository extends JpaRepository<RewardTransaction, Long> {
    Page<RewardTransaction> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    Page<RewardTransaction> findByUserIdAndRewardTypeOrderByCreatedAtDesc(Long userId, RewardTransactionType type, Pageable pageable);
    boolean existsBySourceTransactionIdAndRewardType(Long sourceTransactionId, RewardTransactionType rewardType);
}
