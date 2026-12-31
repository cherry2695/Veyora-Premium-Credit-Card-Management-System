package com.veylora.dto.application;

import com.veylora.enums.*;
import com.veylora.validation.ValidationPatterns;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public class ApplicationDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateApplicationRequest {

        @NotBlank(message = "Applicant name is required.")
        @Size(min = 2, max = 120)
        private String applicantName;

        @NotBlank(message = "Email is required.")
        @Email(message = "Enter a valid email address.")
        private String email;

        @NotBlank(message = "Phone number is required.")
        @Pattern(regexp = ValidationPatterns.PHONE_REGEX, message = "Enter a valid phone number.")
        private String phoneNumber;

        @NotNull(message = "Date of birth is required.")
        @Past(message = "Date of birth must be in the past.")
        private LocalDate dateOfBirth;

        @NotBlank(message = "Employment type is required.")
        private String employmentType;

        @NotBlank(message = "Company name is required.")
        @Size(min = 2, max = 160)
        private String companyName;

        @DecimalMin(value = "0.00", message = "Monthly income cannot be negative.")
        private BigDecimal monthlyIncome;

        @DecimalMin(value = "0.00", message = "Annual income cannot be negative.")
        private BigDecimal annualIncome;

        @Min(value = 0, message = "Existing credit card count cannot be negative.")
        @Max(value = 25, message = "Existing credit card count cannot exceed 25.")
        @Builder.Default
        private Integer existingCreditCardCount = 0;

        private CardCategory requestedCardCategory;

        @DecimalMin(value = "0.00", message = "Requested credit limit cannot be negative.")
        private BigDecimal requestedCreditLimit;

        @NotBlank(message = "Residential address is required.")
        @Size(min = 8, max = 500)
        private String residentialAddress;

        @Size(max = 500)
        private String employmentDetails;

        @NotBlank(message = "Identity document type is required.")
        private String documentType;

        @NotBlank(message = "Identity document number is required.")
        @Pattern(regexp = ValidationPatterns.DOC_ID_REGEX, message = "Enter 5-32 valid alphanumeric characters.")
        private String documentNumber;
    }

    @Data
    public static class UpdateApplicationRequest {
        @Pattern(regexp = ValidationPatterns.PHONE_REGEX, message = "Enter a valid phone number.")
        private String phoneNumber;

        @Size(min = 8, max = 500)
        private String residentialAddress;

        @Size(min = 2, max = 160)
        private String companyName;

        @Size(max = 500)
        private String employmentDetails;

        private CardCategory requestedCardCategory;

        @DecimalMin(value = "0.00")
        private BigDecimal requestedCreditLimit;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApplicationResponse {
        private Long id;
        private String reference;
        private String referenceNumber;
        private Long userId;
        private ApplicationStatus status;
        private String applicantName;
        private String email;
        private String phoneNumber;
        private LocalDate dateOfBirth;
        private EmploymentType employmentType;
        private String companyName;
        private BigDecimal monthlyIncome;
        private BigDecimal annualIncome;
        private Integer existingCreditCardCount;
        private CardCategory requestedCardCategory;
        private BigDecimal requestedCreditLimit;
        private String residentialAddress;
        private String employmentDetails;
        private IdentityDocumentType documentType;
        private String documentNumberMasked;
        private ApprovalTierName assignedTier;
        private BigDecimal approvedCreditLimit;
        private Integer eligibilityScore;
        private String reviewNotes;
        private Instant reviewedAt;
        private Instant createdAt;
        private Instant updatedAt;
        private String source;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApplicationStatusResponse {
        private Long id;
        private String referenceNumber;
        private String applicantName;
        private ApplicationStatus status;
        private Integer eligibilityScore;
        private ApprovalTierName assignedTier;
        private BigDecimal approvedCreditLimit;
        private String reviewNotes;
        private Instant createdAt;
        private Instant updatedAt;
    }
}
