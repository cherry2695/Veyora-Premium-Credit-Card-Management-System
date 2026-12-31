package com.veylora.entity;

import com.veylora.enums.ApprovalTierName;
import com.veylora.enums.VirtualCardStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "virtual_cards")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VirtualCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "card_uid", nullable = false, unique = true, length = 48)
    private String cardUid;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false, unique = true)
    private CreditApplication application;

    @Column(name = "card_number_masked", nullable = false, length = 32)
    private String cardNumberMasked;

    @Column(name = "card_last4", nullable = false, length = 4)
    private String cardLast4;

    @Column(name = "card_token", nullable = false, unique = true, length = 128)
    private String cardToken;

    @Column(name = "cvv_hash", nullable = false, length = 255)
    private String cvvHash;

    @Column(name = "temp_pin_hash", length = 255)
    private String tempPinHash;

    @Column(name = "pin_hash", length = 255)
    private String pinHash;

    @Column(name = "pin_setup_complete", nullable = false)
    @Builder.Default
    private boolean pinSetupComplete = false;

    @Column(name = "card_holder_name", nullable = false, length = 120)
    private String cardHolderName;

    @Enumerated(EnumType.STRING)
    @Column(name = "card_tier", nullable = false, length = 32)
    private ApprovalTierName cardTier;

    @Column(name = "credit_limit", nullable = false, precision = 15, scale = 2)
    private BigDecimal creditLimit;

    @Column(name = "available_limit", nullable = false, precision = 15, scale = 2)
    private BigDecimal availableLimit;

    @Column(name = "expiry_date", nullable = false, length = 7)
    private String expiryDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "card_status", nullable = false, length = 24)
    private VirtualCardStatus cardStatus;

    @Column(name = "is_demo_card", nullable = false)
    @Builder.Default
    private boolean demoCard = true;

    @Column(name = "activated_at")
    private Instant activatedAt;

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
