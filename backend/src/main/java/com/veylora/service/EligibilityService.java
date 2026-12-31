package com.veylora.service;

import com.veylora.dto.common.PagedResponse;
import com.veylora.dto.eligibility.EligibilityDtos.*;
import com.veylora.entity.*;
import com.veylora.enums.ApprovalTierName;
import com.veylora.exception.ResourceNotFoundException;
import com.veylora.mapper.EntityMapper;
import com.veylora.repository.ApprovalTierRepository;
import com.veylora.repository.EligibilityAssessmentRepository;
import com.veylora.repository.EligibilityRuleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class EligibilityService {

    private static final String PRECEDENCE_NOTE =
            "Rules are evaluated deterministically in ascending priority order configured in the database "
                    + "(lowest priority number wins when multiple hackathon demo rules match). "
                    + "These are demonstration rules, not real-world underwriting policies.";

    private final EligibilityRuleRepository ruleRepository;
    private final ApprovalTierRepository tierRepository;
    private final EligibilityAssessmentRepository assessmentRepository;
    private final EntityMapper mapper;

    /**
     * Evaluates an applicant against active configurable database rules and assigns
     * the corresponding official hackathon approval tier (PLATINUM $40k/500, GOLD $20k/300, VISA $10k/150).
     */
    @Transactional
    public EligibilityAssessment evaluateAndPersist(
            User user,
            CreditApplication application,
            BigDecimal annualIncome,
            int existingCreditCardCount
    ) {
        List<EligibilityRule> activeRules = ruleRepository.findByActiveTrueOrderByPriorityAsc();
        List<ApprovalTier> activeTiers = tierRepository.findByActiveTrueOrderByMinEligibilityScoreDesc();

        List<EligibilityRule> matchedRules = new ArrayList<>();
        for (EligibilityRule rule : activeRules) {
            if (matchesRule(rule, annualIncome, existingCreditCardCount)) {
                matchedRules.add(rule);
            }
        }

        EligibilityRule winningRule = matchedRules.isEmpty() ? null : matchedRules.getFirst();
        int score = winningRule != null ? winningRule.getScoreAwarded() : 0;
        String matchedRuleCode = winningRule != null ? winningRule.getRuleCode() : "NO_RULE_MATCHED";
        String matchedCondition = winningRule != null ? winningRule.getRuleName() : "No configured eligibility rule matched";

        List<String> reasonCodes = new ArrayList<>();
        if (matchedRules.isEmpty()) {
            reasonCodes.add("NO_RULE_MATCHED");
        } else {
            for (EligibilityRule r : matchedRules) {
                reasonCodes.add(r.getReasonCode());
            }
        }

        Optional<ApprovalTier> tierOpt = resolveTier(score, activeTiers);
        boolean qualified = tierOpt.isPresent();
        ApprovalTierName recommendedTier = tierOpt.map(ApprovalTier::getTierName).orElse(null);
        BigDecimal recommendedLimit = tierOpt.map(ApprovalTier::getCreditLimit).orElse(null);
        String outcome = qualified ? "APPROVED" : "DOCUMENTS_REQUIRED";

        if (qualified) {
            reasonCodes.add("TIER_" + recommendedTier.name() + "_ELIGIBLE");
        } else {
            reasonCodes.add("ADDITIONAL_DOCUMENTS_REQUIRED");
        }

        String explanation = buildExplanation(score, annualIncome, existingCreditCardCount, winningRule, recommendedTier, recommendedLimit);

        EligibilityAssessment assessment = EligibilityAssessment.builder()
                .user(user)
                .application(application)
                .applicationReference(application != null ? application.getReferenceNumber() : null)
                .calculatedScore(score)
                .qualified(qualified)
                .recommendedTier(recommendedTier)
                .recommendedCreditLimit(recommendedLimit)
                .outcome(outcome)
                .matchedRuleCode(matchedRuleCode)
                .matchedCondition(matchedCondition)
                .reasonCodes(String.join(",", reasonCodes))
                .explanation(explanation)
                .precedenceNote(PRECEDENCE_NOTE)
                .annualIncomeEvaluated(annualIncome)
                .existingCardsEvaluated(existingCreditCardCount)
                .build();

        return assessmentRepository.save(assessment);
    }

    @Transactional
    public EligibilityAssessmentResponse checkEligibility(User user, EligibilityCheckRequest request) {
        int existingCards = request.getExistingCreditCardCount() != null ? request.getExistingCreditCardCount() : 0;
        EligibilityAssessment assessment = evaluateAndPersist(user, null, request.getAnnualIncome(), existingCards);
        return mapper.toAssessmentResponse(assessment);
    }

    @Transactional(readOnly = true)
    public PagedResponse<EligibilityAssessmentResponse> getHistory(Long userId, Pageable pageable) {
        return PagedResponse.from(
                assessmentRepository.findByUserIdOrderByAssessedAtDesc(userId, pageable)
                        .map(mapper::toAssessmentResponse)
        );
    }

    @Transactional(readOnly = true)
    public EligibilityAssessmentResponse getByReference(Long userId, String reference) {
        EligibilityAssessment assessment = assessmentRepository
                .findTopByApplicationReferenceAndUserIdOrderByAssessedAtDesc(reference, userId)
                .orElseThrow(() -> new ResourceNotFoundException("No eligibility assessment found for reference: " + reference));
        return mapper.toAssessmentResponse(assessment);
    }

    @Transactional(readOnly = true)
    public Optional<EligibilityAssessmentResponse> getLatestForUser(Long userId) {
        return assessmentRepository.findTopByUserIdOrderByAssessedAtDesc(userId)
                .map(mapper::toAssessmentResponse);
    }

    @Transactional(readOnly = true)
    public ApprovalDecisionResponse buildApprovalDecision(CreditApplication app, EligibilityAssessment assessment) {
        boolean approved = app.getAssignedTier() != null && app.getApprovedCreditLimit() != null;
        int score = assessment != null ? assessment.getCalculatedScore()
                : (app.getEligibilityScore() != null ? app.getEligibilityScore() : 0);
        String message = approved
                ? String.format("Congratulations! Your VEYLORA %s Card is approved with a $%,.0f demonstration credit limit.",
                app.getAssignedTier().name(), app.getApprovedCreditLimit())
                : "Your application does not currently qualify for automatic approval and requires additional documentation.";
        List<String> nextSteps = approved
                ? List.of(
                "Activate your demonstration virtual card from your dashboard or complete first-time PIN setup.",
                "Review your masked card number, available credit limit, and rewards tier.")
                : List.of(
                "Keep your application reference number for status inquiries.",
                "Wait for an administrator review or update permitted application information.");

        return ApprovalDecisionResponse.builder()
                .reference(app.getReferenceNumber())
                .customerName(app.getApplicantName())
                .score(score)
                .approved(approved)
                .status(app.getStatus().name())
                .cardCategory(app.getAssignedTier())
                .creditLimitUsd(app.getApprovedCreditLimit())
                .message(message)
                .nextSteps(nextSteps)
                .decidedAt(app.getReviewedAt() != null ? app.getReviewedAt() : app.getUpdatedAt())
                .source("api")
                .build();
    }

    @Transactional(readOnly = true)
    public List<ApprovalTierResponse> getActiveTiers() {
        return tierRepository.findByActiveTrueOrderByMinEligibilityScoreDesc().stream()
                .map(mapper::toApprovalTierResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EligibilityRuleResponse> getActiveRules() {
        return ruleRepository.findByActiveTrueOrderByPriorityAsc().stream()
                .map(mapper::toEligibilityRuleResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EligibilityRuleResponse> getAllRules() {
        return ruleRepository.findAllByOrderByPriorityAsc().stream()
                .map(mapper::toEligibilityRuleResponse)
                .toList();
    }

    @Transactional
    public EligibilityRuleResponse updateRule(Long ruleId, UpdateEligibilityRuleRequest req) {
        EligibilityRule rule = ruleRepository.findById(ruleId)
                .orElseThrow(() -> new ResourceNotFoundException("Eligibility rule not found: " + ruleId));
        if (req.getRuleName() != null && !req.getRuleName().isBlank()) {
            rule.setRuleName(req.getRuleName().trim());
        }
        if (req.getMinValue() != null) {
            rule.setMinValue(req.getMinValue());
        }
        if (req.getMaxValue() != null) {
            rule.setMaxValue(req.getMaxValue());
        }
        rule.setScoreAwarded(req.getScoreAwarded());
        rule.setPriority(req.getPriority());
        if (req.getReasonCode() != null && !req.getReasonCode().isBlank()) {
            rule.setReasonCode(req.getReasonCode().trim().toUpperCase());
        }
        if (req.getDescription() != null && !req.getDescription().isBlank()) {
            rule.setDescription(req.getDescription().trim());
        }
        if (req.getActive() != null) {
            rule.setActive(req.getActive());
        }
        return mapper.toEligibilityRuleResponse(ruleRepository.save(rule));
    }

    @Transactional
    public ApprovalTierResponse updateTier(Long tierId, UpdateApprovalTierRequest req) {
        ApprovalTier tier = tierRepository.findById(tierId)
                .orElseThrow(() -> new ResourceNotFoundException("Approval tier not found: " + tierId));
        tier.setMinEligibilityScore(req.getMinEligibilityScore());
        tier.setCreditLimit(req.getCreditLimit());
        if (req.getAnnualFee() != null) {
            tier.setAnnualFee(req.getAnnualFee());
        }
        if (req.getRewardPointsPerUsd() != null) {
            tier.setRewardPointsPerUsd(req.getRewardPointsPerUsd());
        }
        if (req.getCashbackRatePercent() != null) {
            tier.setCashbackRatePercent(req.getCashbackRatePercent());
        }
        if (req.getDescription() != null && !req.getDescription().isBlank()) {
            tier.setDescription(req.getDescription().trim());
        }
        if (req.getActive() != null) {
            tier.setActive(req.getActive());
        }
        return mapper.toApprovalTierResponse(tierRepository.save(tier));
    }

    public ApprovalTier resolveTierOrDefault(int score, ApprovalTierName fallbackTier) {
        List<ApprovalTier> tiers = tierRepository.findByActiveTrueOrderByMinEligibilityScoreDesc();
        return resolveTier(score, tiers)
                .or(() -> tierRepository.findByTierName(fallbackTier))
                .orElseThrow(() -> new ResourceNotFoundException("Configured approval tier not found."));
    }

    private Optional<ApprovalTier> resolveTier(int score, List<ApprovalTier> tiersDesc) {
        for (ApprovalTier tier : tiersDesc) {
            if (score >= tier.getMinEligibilityScore()) {
                return Optional.of(tier);
            }
        }
        return Optional.empty();
    }

    private boolean matchesRule(EligibilityRule rule, BigDecimal annualIncome, int existingCards) {
        BigDecimal income = annualIncome != null ? annualIncome : BigDecimal.ZERO;
        return switch (rule.getConditionType()) {
            case ANNUAL_INCOME_GT -> rule.getMinValue() != null && income.compareTo(rule.getMinValue()) > 0;
            case ANNUAL_INCOME_BETWEEN -> rule.getMinValue() != null && rule.getMaxValue() != null
                    && income.compareTo(rule.getMinValue()) >= 0
                    && income.compareTo(rule.getMaxValue()) <= 0;
            case ANNUAL_INCOME_LT -> rule.getMaxValue() != null && income.compareTo(rule.getMaxValue()) < 0;
            case EXISTING_CARDS_GTE -> rule.getMinValue() != null
                    && BigDecimal.valueOf(existingCards).compareTo(rule.getMinValue()) >= 0;
        };
    }

    private String buildExplanation(
            int score,
            BigDecimal annualIncome,
            int existingCards,
            EligibilityRule winningRule,
            ApprovalTierName tier,
            BigDecimal limit
    ) {
        if (winningRule == null) {
            return String.format(
                    "Evaluated annual income of $%,.2f and %d existing credit card(s). No active eligibility rule matched, resulting in score %d and no approval tier assigned.",
                    annualIncome, existingCards, score
            );
        }
        if (tier != null && limit != null) {
            return String.format(
                    "Evaluated annual income of $%,.2f and %d existing credit card(s). Matched rule '%s' (code: %s) awarding score %d, qualifying for the %s tier with a $%,.2f demonstration credit limit.",
                    annualIncome, existingCards, winningRule.getRuleName(), winningRule.getRuleCode(), score, tier.name(), limit
            );
        }
        return String.format(
                "Evaluated annual income of $%,.2f and %d existing credit card(s). Matched rule '%s' (code: %s) awarding score %d. This score does not meet the minimum threshold for an approval tier; additional documentation is required.",
                annualIncome, existingCards, winningRule.getRuleName(), winningRule.getRuleCode(), score
        );
    }
}
