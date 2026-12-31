package com.veylora.entity;

import com.veylora.enums.ApprovalTierName;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "eligibility_assessments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EligibilityAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id")
    private CreditApplication application;

    @Column(name = "application_reference", length = 40)
    private String applicationReference;

    @Column(name = "calculated_score", nullable = false)
    private Integer calculatedScore;

    @Column(name = "qualified", nullable = false)
    private boolean qualified;

    @Enumerated(EnumType.STRING)
    @Column(name = "recommended_tier", length = 32)
    private ApprovalTierName recommendedTier;

    @Column(name = "recommended_credit_limit", precision = 15, scale = 2)
    private BigDecimal recommendedCreditLimit;

    @Column(name = "outcome", nullable = false, length = 40)
    private String outcome;

    @Column(name = "matched_rule_code", nullable = false, length = 64)
    private String matchedRuleCode;

    @Column(name = "matched_condition", nullable = false, length = 255)
    private String matchedCondition;

    @Column(name = "reason_codes", nullable = false, length = 500)
    private String reasonCodes;

    @Column(name = "explanation", nullable = false, columnDefinition = "TEXT")
    private String explanation;

    @Column(name = "precedence_note", nullable = false, length = 500)
    private String precedenceNote;

    @Column(name = "annual_income_evaluated", nullable = false, precision = 15, scale = 2)
    private BigDecimal annualIncomeEvaluated;

    @Column(name = "existing_cards_evaluated", nullable = false)
    @Builder.Default
    private Integer existingCardsEvaluated = 0;

    @Column(name = "assessed_at", nullable = false, updatable = false)
    private Instant assessedAt;

    @PrePersist
    protected void onCreate() {
        if (this.assessedAt == null) {
            this.assessedAt = Instant.now();
        }
    }
}
