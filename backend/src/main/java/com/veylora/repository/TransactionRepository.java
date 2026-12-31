package com.veylora.repository;

import com.veylora.entity.Transaction;
import com.veylora.enums.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    Optional<Transaction> findByIdAndUserId(Long id, Long userId);
    List<Transaction> findTop5ByUserIdOrderByTransactionDateDesc(Long userId);

    @Query("SELECT t FROM Transaction t WHERE t.user.id = :userId AND (:type IS NULL OR t.transactionType = :type) AND (:from IS NULL OR t.transactionDate >= :from) AND (:to IS NULL OR t.transactionDate <= :to)")
    Page<Transaction> findUserTransactions(
            @Param("userId") Long userId,
            @Param("type") TransactionType type,
            @Param("from") Instant from,
            @Param("to") Instant to,
            Pageable pageable
    );

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.user.id = :userId AND t.transactionType = 'PURCHASE' AND t.transactionStatus = 'COMPLETED'")
    BigDecimal sumCompletedPurchasesByUser(@Param("userId") Long userId);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.user.id = :userId AND t.transactionType IN ('REFUND', 'PAYMENT') AND t.transactionStatus = 'COMPLETED'")
    BigDecimal sumCompletedCreditsByUser(@Param("userId") Long userId);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.transactionType = 'PURCHASE' AND t.transactionStatus = 'COMPLETED'")
    BigDecimal sumAllCompletedPurchases();
}
