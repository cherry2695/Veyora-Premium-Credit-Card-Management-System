package com.veylora;

import com.veylora.entity.ApprovalTier;
import com.veylora.entity.EligibilityAssessment;
import com.veylora.entity.EligibilityRule;
import com.veylora.entity.User;
import com.veylora.enums.ApprovalTierName;
import com.veylora.enums.RuleConditionType;
import com.veylora.mapper.EntityMapper;
import com.veylora.repository.ApprovalTierRepository;
import com.veylora.repository.EligibilityAssessmentRepository;
import com.veylora.repository.EligibilityRuleRepository;
import com.veylora.service.EligibilityService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EligibilityServiceUnitTest {

    @Mock
    private EligibilityRuleRepository ruleRepository;

    @Mock
    private ApprovalTierRepository tierRepository;

    @Mock
    private EligibilityAssessmentRepository assessmentRepository;

    private EligibilityService eligibilityService;
    private User testUser;

    @BeforeEach
    void setUp() {
        eligibilityService = new EligibilityService(
                ruleRepository, tierRepository, assessmentRepository, new EntityMapper()
        );
        testUser = User.builder().id(1L).fullName("Test User").email("test@veylora.local").build();

        when(ruleRepository.findByActiveTrueOrderByPriorityAsc()).thenReturn(List.of(
                EligibilityRule.builder().ruleCode("SALARY_GT_200K").ruleName("Income > $200k")
                        .conditionType(RuleConditionType.ANNUAL_INCOME_GT)
                        .minValue(new BigDecimal("200000")).scoreAwarded(500).priority(10)
                        .reasonCode("HIGH_INCOME_PLATINUM").active(true).build(),
                EligibilityRule.builder().ruleCode("EXISTING_CARDS_GTE_2").ruleName("2+ cards")
                        .conditionType(RuleConditionType.EXISTING_CARDS_GTE)
                        .minValue(new BigDecimal("2")).scoreAwarded(300).priority(20)
                        .reasonCode("ESTABLISHED_CREDIT_GOLD").active(true).build(),
                EligibilityRule.builder().ruleCode("SALARY_50K_TO_200K").ruleName("Income $50k-$200k")
                        .conditionType(RuleConditionType.ANNUAL_INCOME_BETWEEN)
                        .minValue(new BigDecimal("50000")).maxValue(new BigDecimal("200000"))
                        .scoreAwarded(150).priority(30)
                        .reasonCode("MODERATE_INCOME_VISA").active(true).build(),
                EligibilityRule.builder().ruleCode("SALARY_LT_50K").ruleName("Income < $50k")
                        .conditionType(RuleConditionType.ANNUAL_INCOME_LT)
                        .maxValue(new BigDecimal("50000")).scoreAwarded(50).priority(40)
                        .reasonCode("INCOME_BELOW_THRESHOLD").active(true).build()
        ));

        when(tierRepository.findByActiveTrueOrderByMinEligibilityScoreDesc()).thenReturn(List.of(
                ApprovalTier.builder().tierName(ApprovalTierName.PLATINUM).minEligibilityScore(500)
                        .creditLimit(new BigDecimal("40000.00")).active(true).build(),
                ApprovalTier.builder().tierName(ApprovalTierName.GOLD).minEligibilityScore(300)
                        .creditLimit(new BigDecimal("20000.00")).active(true).build(),
                ApprovalTier.builder().tierName(ApprovalTierName.VISA).minEligibilityScore(150)
                        .creditLimit(new BigDecimal("10000.00")).active(true).build()
        ));

        when(assessmentRepository.save(any(EligibilityAssessment.class)))
                .thenAnswer(inv -> inv.getArgument(0));
    }

    @Test
    void highIncomeWinsOverMultipleCardsByPriority() {
        EligibilityAssessment result = eligibilityService.evaluateAndPersist(
                testUser, null, new BigDecimal("250000.00"), 3
        );
        assertEquals(500, result.getCalculatedScore());
        assertTrue(result.isQualified());
        assertEquals(ApprovalTierName.PLATINUM, result.getRecommendedTier());
        assertEquals(0, result.getRecommendedCreditLimit().compareTo(new BigDecimal("40000.00")));
        assertTrue(result.getReasonCodes().contains("HIGH_INCOME_PLATINUM"));
    }

    @Test
    void twoExistingCardsYieldsGoldTier() {
        EligibilityAssessment result = eligibilityService.evaluateAndPersist(
                testUser, null, new BigDecimal("100000.00"), 2
        );
        assertEquals(300, result.getCalculatedScore());
        assertTrue(result.isQualified());
        assertEquals(ApprovalTierName.GOLD, result.getRecommendedTier());
        assertEquals(0, result.getRecommendedCreditLimit().compareTo(new BigDecimal("20000.00")));
    }

    @Test
    void moderateIncomeYieldsVisaTier() {
        EligibilityAssessment result = eligibilityService.evaluateAndPersist(
                testUser, null, new BigDecimal("75000.00"), 1
        );
        assertEquals(150, result.getCalculatedScore());
        assertTrue(result.isQualified());
        assertEquals(ApprovalTierName.VISA, result.getRecommendedTier());
        assertEquals(0, result.getRecommendedCreditLimit().compareTo(new BigDecimal("10000.00")));
    }

    @Test
    void lowIncomeDoesNotAssignTier() {
        EligibilityAssessment result = eligibilityService.evaluateAndPersist(
                testUser, null, new BigDecimal("30000.00"), 0
        );
        assertEquals(50, result.getCalculatedScore());
        assertFalse(result.isQualified());
        assertNull(result.getRecommendedTier());
        assertNull(result.getRecommendedCreditLimit());
        assertEquals("DOCUMENTS_REQUIRED", result.getOutcome());
    }
}
