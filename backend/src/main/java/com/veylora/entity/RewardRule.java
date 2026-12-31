package com.veylora.entity;

import com.veylora.enums.ApprovalTierName;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "reward_rules")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RewardRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "card_tier", nullable = false, unique = true, length = 32)
    private ApprovalTierName cardTier;

    @Column(name = "points_per_dollar", nullable = false, precision = 6, scale = 2)
    private BigDecimal pointsPerDollar;

    @Column(name = "cashback_percent", nullable = false, precision = 5, scale = 2)
    private BigDecimal cashbackPercent;

    @Column(name = "point_redemption_value_usd", nullable = false, precision = 8, scale = 4)
    private BigDecimal pointRedemptionValueUsd;

    @Column(name = "min_redemption_points", nullable = false)
    @Builder.Default
    private Long minRedemptionPoints = 100L;

    @Column(name = "active", nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.updatedAt = Instant.now();
    }
}
