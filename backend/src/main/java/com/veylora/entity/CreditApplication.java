package com.veylora.entity;

import com.veylora.enums.*;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "credit_applications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreditApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "reference_number", nullable = false, unique = true, length = 40)
    private String referenceNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "applicant_name", nullable = false, length = 120)
    private String applicantName;

    @Column(name = "email", nullable = false, length = 160)
    private String email;

    @Column(name = "phone_number", nullable = false, length = 30)
    private String phoneNumber;

    @Column(name = "date_of_birth", nullable = false)
    private LocalDate dateOfBirth;

    @Enumerated(EnumType.STRING)
    @Column(name = "employment_type", nullable = false, length = 40)
    private EmploymentType employmentType;

    @Column(name = "company_name", nullable = false, length = 160)
    private String companyName;

    @Column(name = "monthly_income", nullable = false, precision = 15, scale = 2)
    private BigDecimal monthlyIncome;

    @Column(name = "annual_income", nullable = false, precision = 15, scale = 2)
    private BigDecimal annualIncome;

    @Column(name = "existing_credit_card_count", nullable = false)
    @Builder.Default
    private Integer existingCreditCardCount = 0;

    @Enumerated(EnumType.STRING)
    @Column(name = "requested_card_category", nullable = false, length = 32)
    private CardCategory requestedCardCategory;

    @Column(name = "requested_credit_limit", precision = 15, scale = 2)
    private BigDecimal requestedCreditLimit;

    @Column(name = "residential_address", nullable = false, length = 500)
    private String residentialAddress;

    @Column(name = "employment_details", length = 500)
    private String employmentDetails;

    @Enumerated(EnumType.STRING)
    @Column(name = "document_type", nullable = false, length = 40)
    private IdentityDocumentType documentType;

    @Column(name = "document_number_masked", nullable = false, length = 64)
    private String documentNumberMasked;

    @Column(name = "document_number_hash", nullable = false, length = 128)
    private String documentNumberHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 32)
    private ApplicationStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "assigned_tier", length = 32)
    private ApprovalTierName assignedTier;

    @Column(name = "approved_credit_limit", precision = 15, scale = 2)
    private BigDecimal approvedCreditLimit;

    @Column(name = "eligibility_score")
    private Integer eligibilityScore;

    @Column(name = "review_notes", length = 500)
    private String reviewNotes;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by")
    private User reviewedBy;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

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
