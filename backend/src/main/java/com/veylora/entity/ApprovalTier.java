package com.veylora.entity;

import com.veylora.enums.ApprovalTierName;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "approval_tiers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApprovalTier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "tier_name", nullable = false, unique = true, length = 32)
    private ApprovalTierName tierName;

    @Column(name = "min_eligibility_score", nullable = false)
    private Integer minEligibilityScore;

    @Column(name = "credit_limit", nullable = false, precision = 15, scale = 2)
    private BigDecimal creditLimit;

    @Column(name = "annual_fee", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal annualFee = BigDecimal.ZERO;

    @Column(name = "reward_points_per_usd", nullable = false, precision = 6, scale = 2)
    @Builder.Default
    private BigDecimal rewardPointsPerUsd = BigDecimal.ONE;

    @Column(name = "cashback_rate_percent", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal cashbackRatePercent = BigDecimal.ONE;

    @Column(name = "description", length = 500)
    private String description;

    @Column(name = "active", nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }
}
