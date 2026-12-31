package com.veylora.mapper;

import com.veylora.dto.admin.AdminDtos.AuditLogResponse;
import com.veylora.dto.application.ApplicationDtos.ApplicationResponse;
import com.veylora.dto.application.ApplicationDtos.ApplicationStatusResponse;
import com.veylora.dto.card.CreditCardDtos.CreditCardResponse;
import com.veylora.dto.eligibility.EligibilityDtos.*;
import com.veylora.dto.notification.NotificationDtos.NotificationResponse;
import com.veylora.dto.reward.RewardDtos.RewardTransactionResponse;
import com.veylora.dto.transaction.TransactionDtos.TransactionResponse;
import com.veylora.dto.user.UserDtos.AdminUserResponse;
import com.veylora.dto.user.UserProfileResponse;
import com.veylora.dto.virtualcard.VirtualCardResponse;
import com.veylora.entity.*;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Component
public class EntityMapper {

    public UserProfileResponse toUserProfile(User user) {
        List<String> roles = user.getRoles().stream()
                .map(r -> r.getName().name())
                .sorted()
                .toList();
        String primaryRole = roles.contains("ADMIN") ? "ADMIN" : "USER";
        return UserProfileResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .dateOfBirth(user.getDateOfBirth())
                .address(user.getAddress())
                .roles(roles)
                .role(primaryRole)
                .active(user.isActive())
                .createdAt(user.getCreatedAt())
                .source("api")
                .build();
    }

    public AdminUserResponse toAdminUser(User user) {
        return AdminUserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .dateOfBirth(user.getDateOfBirth())
                .address(user.getAddress())
                .active(user.isActive())
                .roles(user.getRoles().stream().map(r -> r.getName().name()).sorted().toList())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }

    public CreditCardResponse toCreditCardResponse(CreditCard card) {
        List<String> benefitsList = card.getBenefits() == null ? List.of()
                : Arrays.stream(card.getBenefits().split("\\|"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
        return CreditCardResponse.builder()
                .id(card.getId())
                .cardName(card.getCardName())
                .cardCategory(card.getCardCategory())
                .tagline(card.getTagline())
                .description(card.getDescription())
                .benefits(benefitsList)
                .cardColor(card.getCardColor())
                .cardImage(card.getCardImage())
                .annualFee(card.getAnnualFee())
                .rewardInformation(card.getRewardInformation())
                .featured(card.isFeatured())
                .activeStatus(card.isActiveStatus())
                .createdAt(card.getCreatedAt())
                .updatedAt(card.getUpdatedAt())
                .build();
    }

    public ApplicationResponse toApplicationResponse(CreditApplication app) {
        return ApplicationResponse.builder()
                .id(app.getId())
                .reference(app.getReferenceNumber())
                .referenceNumber(app.getReferenceNumber())
                .userId(app.getUser().getId())
                .status(app.getStatus())
                .applicantName(app.getApplicantName())
                .email(app.getEmail())
                .phoneNumber(app.getPhoneNumber())
                .dateOfBirth(app.getDateOfBirth())
                .employmentType(app.getEmploymentType())
                .companyName(app.getCompanyName())
                .monthlyIncome(app.getMonthlyIncome())
                .annualIncome(app.getAnnualIncome())
                .existingCreditCardCount(app.getExistingCreditCardCount())
                .requestedCardCategory(app.getRequestedCardCategory())
                .requestedCreditLimit(app.getRequestedCreditLimit())
                .residentialAddress(app.getResidentialAddress())
                .employmentDetails(app.getEmploymentDetails())
                .documentType(app.getDocumentType())
                .documentNumberMasked(app.getDocumentNumberMasked())
                .assignedTier(app.getAssignedTier())
                .approvedCreditLimit(app.getApprovedCreditLimit())
                .eligibilityScore(app.getEligibilityScore())
                .reviewNotes(app.getReviewNotes())
                .reviewedAt(app.getReviewedAt())
                .createdAt(app.getCreatedAt())
                .updatedAt(app.getUpdatedAt())
                .source("api")
                .build();
    }

    public ApplicationStatusResponse toApplicationStatus(CreditApplication app) {
        return ApplicationStatusResponse.builder()
                .id(app.getId())
                .referenceNumber(app.getReferenceNumber())
                .applicantName(app.getApplicantName())
                .status(app.getStatus())
                .eligibilityScore(app.getEligibilityScore())
                .assignedTier(app.getAssignedTier())
                .approvedCreditLimit(app.getApprovedCreditLimit())
                .reviewNotes(app.getReviewNotes())
                .createdAt(app.getCreatedAt())
                .updatedAt(app.getUpdatedAt())
                .build();
    }

    public EligibilityAssessmentResponse toAssessmentResponse(EligibilityAssessment a) {
        List<String> reasonList = a.getReasonCodes() == null ? List.of()
                : Arrays.stream(a.getReasonCodes().split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
        return EligibilityAssessmentResponse.builder()
                .id(a.getId())
                .applicationReference(a.getApplicationReference())
                .customerName(a.getUser().getFullName())
                .score(a.getCalculatedScore())
                .qualified(a.isQualified())
                .recommendedTier(a.getRecommendedTier())
                .recommendedCreditLimit(a.getRecommendedCreditLimit())
                .outcome(a.getOutcome())
                .matchedRuleCode(a.getMatchedRuleCode())
                .matchedCondition(a.getMatchedCondition())
                .reasonCodes(reasonList)
                .explanation(a.getExplanation())
                .precedenceNote(a.getPrecedenceNote())
                .annualIncomeEvaluated(a.getAnnualIncomeEvaluated())
                .existingCardsEvaluated(a.getExistingCardsEvaluated())
                .assessedAt(a.getAssessedAt())
                .source("api")
                .build();
    }

    public ApprovalTierResponse toApprovalTierResponse(ApprovalTier tier) {
        return ApprovalTierResponse.builder()
                .id(tier.getId())
                .tierName(tier.getTierName())
                .minEligibilityScore(tier.getMinEligibilityScore())
                .creditLimit(tier.getCreditLimit())
                .annualFee(tier.getAnnualFee())
                .rewardPointsPerUsd(tier.getRewardPointsPerUsd())
                .cashbackRatePercent(tier.getCashbackRatePercent())
                .description(tier.getDescription())
                .active(tier.isActive())
                .build();
    }

    public EligibilityRuleResponse toEligibilityRuleResponse(EligibilityRule rule) {
        return EligibilityRuleResponse.builder()
                .id(rule.getId())
                .ruleCode(rule.getRuleCode())
                .ruleName(rule.getRuleName())
                .conditionType(rule.getConditionType())
                .minValue(rule.getMinValue())
                .maxValue(rule.getMaxValue())
                .scoreAwarded(rule.getScoreAwarded())
                .priority(rule.getPriority())
                .reasonCode(rule.getReasonCode())
                .description(rule.getDescription())
                .active(rule.isActive())
                .build();
    }

    public VirtualCardResponse toVirtualCardResponse(VirtualCard card) {
        BigDecimal used = card.getCreditLimit().subtract(card.getAvailableLimit());
        if (used.compareTo(BigDecimal.ZERO) < 0) {
            used = BigDecimal.ZERO;
        }
        return VirtualCardResponse.builder()
                .id(card.getId())
                .cardUid(card.getCardUid())
                .userId(card.getUser().getId())
                .applicationId(card.getApplication().getId())
                .applicationReference(card.getApplication().getReferenceNumber())
                .cardHolderName(card.getCardHolderName())
                .cardTier(card.getCardTier())
                .maskedCardNumber(card.getCardNumberMasked())
                .last4(card.getCardLast4())
                .expiryDate(card.getExpiryDate())
                .creditLimit(card.getCreditLimit())
                .availableLimit(card.getAvailableLimit())
                .usedLimit(used)
                .status(card.getCardStatus())
                .pinSetupComplete(card.isPinSetupComplete())
                .demoCard(card.isDemoCard())
                .activatedAt(card.getActivatedAt())
                .createdAt(card.getCreatedAt())
                .source("api")
                .build();
    }

    public TransactionResponse toTransactionResponse(Transaction tx) {
        return TransactionResponse.builder()
                .id(tx.getId())
                .transactionReference(tx.getTransactionReference())
                .userId(tx.getUser().getId())
                .virtualCardId(tx.getVirtualCard().getId())
                .maskedCardNumber(tx.getVirtualCard().getCardNumberMasked())
                .merchantName(tx.getMerchantName())
                .merchantCategory(tx.getMerchantCategory())
                .amount(tx.getAmount())
                .transactionType(tx.getTransactionType())
                .transactionStatus(tx.getTransactionStatus())
                .description(tx.getDescription())
                .simulated(tx.isSimulated())
                .transactionDate(tx.getTransactionDate())
                .createdAt(tx.getCreatedAt())
                .build();
    }

    public RewardTransactionResponse toRewardTransactionResponse(RewardTransaction rt) {
        return RewardTransactionResponse.builder()
                .id(rt.getId())
                .sourceTransactionId(rt.getSourceTransaction() != null ? rt.getSourceTransaction().getId() : null)
                .rewardType(rt.getRewardType())
                .pointsDelta(rt.getPointsDelta())
                .cashbackDelta(rt.getCashbackDelta())
                .description(rt.getDescription())
                .createdAt(rt.getCreatedAt())
                .build();
    }

    public NotificationResponse toNotificationResponse(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .userId(n.getUser().getId())
                .title(n.getTitle())
                .message(n.getMessage())
                .notificationType(n.getNotificationType())
                .read(n.isRead())
                .readAt(n.getReadAt())
                .createdAt(n.getCreatedAt())
                .build();
    }

    public AuditLogResponse toAuditLogResponse(AuditLog log) {
        return AuditLogResponse.builder()
                .id(log.getId())
                .actorUserId(log.getActorUser() != null ? log.getActorUser().getId() : null)
                .actorEmail(log.getActorEmail())
                .action(log.getAction())
                .entityType(log.getEntityType())
                .entityId(log.getEntityId())
                .details(log.getDetails())
                .ipAddress(log.getIpAddress())
                .createdAt(log.getCreatedAt())
                .build();
    }
}
