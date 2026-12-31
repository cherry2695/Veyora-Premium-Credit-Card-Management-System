package com.veylora.repository;

import com.veylora.entity.VirtualCard;
import com.veylora.enums.VirtualCardStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface VirtualCardRepository extends JpaRepository<VirtualCard, Long> {
    List<VirtualCard> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<VirtualCard> findByIdAndUserId(Long id, Long userId);
    Optional<VirtualCard> findByApplicationId(Long applicationId);
    Optional<VirtualCard> findByApplicationReferenceNumberAndUserId(String referenceNumber, Long userId);
    Optional<VirtualCard> findByCardToken(String cardToken);
    Optional<VirtualCard> findTopByUserIdOrderByCreatedAtDesc(Long userId);
    long countByCardStatus(VirtualCardStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT v FROM VirtualCard v WHERE v.id = :id AND v.user.id = :userId")
    Optional<VirtualCard> findByIdAndUserIdForUpdate(@Param("id") Long id, @Param("userId") Long userId);
}
