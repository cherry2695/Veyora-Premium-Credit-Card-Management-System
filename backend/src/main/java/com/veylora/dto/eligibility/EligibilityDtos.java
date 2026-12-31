package com.veylora.dto.eligibility;

import com.veylora.enums.ApprovalTierName;
import com.veylora.enums.RuleConditionType;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public class EligibilityDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EligibilityCheckRequest {
        @NotNull(message = "Annual income is required.")
        @DecimalMin(value = "0.00", message = "Annual income cannot be negative.")
        private BigDecimal annualIncome;

        @Min(value = 0, message = "Existing credit card count cannot be negative.")
        @Max(value = 25, message = "Existing credit card count cannot exceed 25.")
        @Builder.Default
        private Integer existingCreditCardCount = 0;

        private Long applicationId;
        private String applicationReference;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EligibilityAssessmentResponse {
        private Long id;
        private String applicationReference;
        private String customerName;
        private Integer score;
        private boolean qualified;
        private ApprovalTierName recommendedTier;
        private BigDecimal recommendedCreditLimit;
        private String outcome;
        private String matchedRuleCode;
        private String matchedCondition;
        private List<String> reasonCodes;
        private String explanation;
        private String precedenceNote;
        private BigDecimal annualIncomeEvaluated;
        private Integer existingCardsEvaluated;
        private Instant assessedAt;
        private String source;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApprovalDecisionResponse {
        private String reference;
        private String customerName;
        private Integer score;
        private boolean approved;
        private String status;
        private ApprovalTierName cardCategory;
        private BigDecimal creditLimitUsd;
        private String message;
        private List<String> nextSteps;
        private Instant decidedAt;
        private String source;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApprovalTierResponse {
        private Long id;
        private ApprovalTierName tierName;
        private Integer minEligibilityScore;
        private BigDecimal creditLimit;
        private BigDecimal annualFee;
        private BigDecimal rewardPointsPerUsd;
        private BigDecimal cashbackRatePercent;
        private String description;
        private boolean active;
    }

    @Data
    public static class UpdateApprovalTierRequest {
        @NotNull @Min(0)
        private Integer minEligibilityScore;

        @NotNull @DecimalMin("0.00")
        private BigDecimal creditLimit;

        @DecimalMin("0.00")
        private BigDecimal annualFee;

        @DecimalMin("0.00")
        private BigDecimal rewardPointsPerUsd;

        @DecimalMin("0.00")
        private BigDecimal cashbackRatePercent;

        private String description;
        private Boolean active;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EligibilityRuleResponse {
        private Long id;
        private String ruleCode;
        private String ruleName;
        private RuleConditionType conditionType;
        private BigDecimal minValue;
        private BigDecimal maxValue;
        private Integer scoreAwarded;
        private Integer priority;
        private String reasonCode;
        private String description;
        private boolean active;
    }

    @Data
    public static class UpdateEligibilityRuleRequest {
        private String ruleName;
        private BigDecimal minValue;
        private BigDecimal maxValue;

        @NotNull @Min(0)
        private Integer scoreAwarded;

        @NotNull @Min(1)
        private Integer priority;

        private String reasonCode;
        private String description;
        private Boolean active;
    }
}
