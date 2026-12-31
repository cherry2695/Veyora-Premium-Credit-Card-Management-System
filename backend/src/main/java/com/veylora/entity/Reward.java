package com.veylora.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "rewards")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Reward {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "points_balance", nullable = false)
    @Builder.Default
    private Long pointsBalance = 0L;

    @Column(name = "total_points_earned", nullable = false)
    @Builder.Default
    private Long totalPointsEarned = 0L;

    @Column(name = "total_points_redeemed", nullable = false)
    @Builder.Default
    private Long totalPointsRedeemed = 0L;

    @Column(name = "cashback_balance", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal cashbackBalance = BigDecimal.ZERO;

    @Column(name = "total_cashback_earned", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal totalCashbackEarned = BigDecimal.ZERO;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.updatedAt = Instant.now();
    }
}
