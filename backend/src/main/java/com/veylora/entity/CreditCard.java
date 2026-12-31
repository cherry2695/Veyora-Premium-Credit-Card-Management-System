package com.veylora.entity;

import com.veylora.enums.CardCategory;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "credit_cards")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreditCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "card_name", nullable = false, length = 120)
    private String cardName;

    @Enumerated(EnumType.STRING)
    @Column(name = "card_category", nullable = false, length = 32)
    private CardCategory cardCategory;

    @Column(name = "tagline", length = 180)
    private String tagline;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "benefits", nullable = false, columnDefinition = "TEXT")
    private String benefits;

    @Column(name = "card_color", nullable = false, length = 60)
    private String cardColor;

    @Column(name = "card_image", length = 255)
    private String cardImage;

    @Column(name = "annual_fee", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal annualFee = BigDecimal.ZERO;

    @Column(name = "reward_information", nullable = false, length = 500)
    private String rewardInformation;

    @Column(name = "featured", nullable = false)
    @Builder.Default
    private boolean featured = false;

    @Column(name = "active_status", nullable = false)
    @Builder.Default
    private boolean activeStatus = true;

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
