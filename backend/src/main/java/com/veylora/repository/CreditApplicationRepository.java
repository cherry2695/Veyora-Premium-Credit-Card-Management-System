package com.veylora.repository;

import com.veylora.entity.CreditApplication;
import com.veylora.enums.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface CreditApplicationRepository extends JpaRepository<CreditApplication, Long> {
    Optional<CreditApplication> findByReferenceNumber(String referenceNumber);
    Optional<CreditApplication> findByIdAndUserId(Long id, Long userId);
    Optional<CreditApplication> findByReferenceNumberAndUserId(String referenceNumber, Long userId);
    Page<CreditApplication> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    List<CreditApplication> findTop10ByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<CreditApplication> findTopByUserIdOrderByCreatedAtDesc(Long userId);
    boolean existsByUserIdAndStatusIn(Long userId, Collection<ApplicationStatus> statuses);
    long countByStatus(ApplicationStatus status);

    @Query("SELECT a FROM CreditApplication a WHERE (:status IS NULL OR a.status = :status) AND (:q IS NULL OR :q = '' OR LOWER(a.referenceNumber) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(a.applicantName) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(a.email) LIKE LOWER(CONCAT('%', :q, '%')))")
    Page<CreditApplication> searchApplications(@Param("status") ApplicationStatus status, @Param("q") String query, Pageable pageable);
}
