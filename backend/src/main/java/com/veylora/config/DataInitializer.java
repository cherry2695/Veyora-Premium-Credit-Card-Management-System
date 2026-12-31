package com.veylora.config;

import com.veylora.entity.*;
import com.veylora.enums.*;
import com.veylora.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final ApprovalTierRepository approvalTierRepository;
    private final EligibilityRuleRepository eligibilityRuleRepository;
    private final CreditCardRepository creditCardRepository;
    private final RewardRuleRepository rewardRuleRepository;
    private final RewardRepository rewardRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${veylora.admin.seed-enabled:false}")
    private boolean adminSeedEnabled;

    @Value("${veylora.admin.seed-email:admin@veylora.local}")
    private String adminSeedEmail;

    @Value("${veylora.admin.seed-password:}")
    private String adminSeedPassword;

    @Value("${veylora.admin.seed-name:VEYLORA Administrator}")
    private String adminSeedName;

    @Override
    @Transactional
    public void run(String... args) {
        seedRoles();
        seedApprovalTiers();
        seedEligibilityRules();
        seedCreditCards();
        seedRewardRules();
        seedAdminUserIfConfigured();
    }

    private void seedRoles() {
        if (roleRepository.findByName(RoleName.USER).isEmpty()) {
            roleRepository.save(Role.builder()
                    .name(RoleName.USER)
                    .description("Standard VEYLORA customer role")
                    .build());
        }
        if (roleRepository.findByName(RoleName.ADMIN).isEmpty()) {
            roleRepository.save(Role.builder()
                    .name(RoleName.ADMIN)
                    .description("Platform administrator role with management privileges")
                    .build());
        }
    }

    private void seedApprovalTiers() {
        if (approvalTierRepository.count() > 0) {
            return;
        }
        approvalTierRepository.saveAll(List.of(
                ApprovalTier.builder()
                        .tierName(ApprovalTierName.PLATINUM)
                        .minEligibilityScore(500)
                        .creditLimit(new BigDecimal("40000.00"))
                        .annualFee(new BigDecimal("195.00"))
                        .rewardPointsPerUsd(new BigDecimal("3.00"))
                        .cashbackRatePercent(new BigDecimal("3.00"))
                        .description("Flagship hackathon approval tier with $40,000 demonstration credit limit (minimum score: 500).")
                        .active(true)
                        .build(),
                ApprovalTier.builder()
                        .tierName(ApprovalTierName.GOLD)
                        .minEligibilityScore(300)
                        .creditLimit(new BigDecimal("20000.00"))
                        .annualFee(new BigDecimal("95.00"))
                        .rewardPointsPerUsd(new BigDecimal("2.00"))
                        .cashbackRatePercent(new BigDecimal("2.00"))
                        .description("Balanced mid-tier hackathon approval tier with $20,000 demonstration credit limit (minimum score: 300).")
                        .active(true)
                        .build(),
                ApprovalTier.builder()
                        .tierName(ApprovalTierName.VISA)
                        .minEligibilityScore(150)
                        .creditLimit(new BigDecimal("10000.00"))
                        .annualFee(new BigDecimal("0.00"))
                        .rewardPointsPerUsd(new BigDecimal("1.00"))
                        .cashbackRatePercent(new BigDecimal("1.00"))
                        .description("Streamlined entry hackathon approval tier with $10,000 demonstration credit limit (minimum score: 150).")
                        .active(true)
                        .build()
        ));
    }

    private void seedEligibilityRules() {
        if (eligibilityRuleRepository.count() > 0) {
            return;
        }
        eligibilityRuleRepository.saveAll(List.of(
                EligibilityRule.builder()
                        .ruleCode("SALARY_GT_200K")
                        .ruleName("High Annual Income (> $200,000 USD)")
                        .conditionType(RuleConditionType.ANNUAL_INCOME_GT)
                        .minValue(new BigDecimal("200000.00"))
                        .scoreAwarded(500)
                        .priority(10)
                        .reasonCode("HIGH_INCOME_PLATINUM")
                        .description("Annual income strictly greater than $200,000 USD awards eligibility score 500 (Platinum tier).")
                        .active(true)
                        .build(),
                EligibilityRule.builder()
                        .ruleCode("EXISTING_CARDS_GTE_2")
                        .ruleName("Multiple Existing Credit Cards (2+)")
                        .conditionType(RuleConditionType.EXISTING_CARDS_GTE)
                        .minValue(new BigDecimal("2.00"))
                        .scoreAwarded(300)
                        .priority(20)
                        .reasonCode("ESTABLISHED_CREDIT_GOLD")
                        .description("Holding 2 or more existing credit cards awards eligibility score 300 (Gold tier).")
                        .active(true)
                        .build(),
                EligibilityRule.builder()
                        .ruleCode("SALARY_50K_TO_200K")
                        .ruleName("Moderate Annual Income ($50,000 - $200,000 USD)")
                        .conditionType(RuleConditionType.ANNUAL_INCOME_BETWEEN)
                        .minValue(new BigDecimal("50000.00"))
                        .maxValue(new BigDecimal("200000.00"))
                        .scoreAwarded(150)
                        .priority(30)
                        .reasonCode("MODERATE_INCOME_VISA")
                        .description("Annual income between $50,000 and $200,000 USD awards eligibility score 150 (Visa tier).")
                        .active(true)
                        .build(),
                EligibilityRule.builder()
                        .ruleCode("SALARY_LT_50K")
                        .ruleName("Income Below Minimum Threshold (< $50,000 USD)")
                        .conditionType(RuleConditionType.ANNUAL_INCOME_LT)
                        .maxValue(new BigDecimal("50000.00"))
                        .scoreAwarded(50)
                        .priority(40)
                        .reasonCode("INCOME_BELOW_THRESHOLD")
                        .description("Annual income below $50,000 USD awards eligibility score 50 and requires additional documents.")
                        .active(true)
                        .build()
        ));
    }

    private void seedCreditCards() {
        if (creditCardRepository.count() > 0) {
            return;
        }
        creditCardRepository.saveAll(List.of(
                CreditCard.builder()
                        .cardName("VEYORA Travel Card")
                        .cardCategory(CardCategory.TRAVEL)
                        .tagline("Fly Beyond Borders")
                        .description("Premium travel lifestyle card built for global explorers, lounge access concepts, and seamless multi-currency digital tracking.")
                        .benefits("Airport lounge concept access|Zero foreign transaction demo fee|3X reward points on travel bookings|Instant digital card issuance on approval")
                        .cardColor("#1C6CFF")
                        .cardImage("card-travel.jpg")
                        .annualFee(new BigDecimal("195.00"))
                        .rewardInformation("3X reward points per USD on flights, hotels, and transit; up to 3% cashback equivalent for Platinum tier.")
                        .featured(true)
                        .activeStatus(true)
                        .build(),
                CreditCard.builder()
                        .cardName("VEYORA Shopping Card")
                        .cardCategory(CardCategory.SHOPPING)
                        .tagline("Shop Smarter Every Day")
                        .description("Designed for curated retail experiences, online checkout protection, and elevated everyday shopping rewards.")
                        .benefits("2X reward points on retail & e-commerce|Extended warranty concept coverage|Instant spend notifications|Protected first-time PIN activation")
                        .cardColor("#FF5C60")
                        .cardImage("card-shopping.jpg")
                        .annualFee(new BigDecimal("49.00"))
                        .rewardInformation("2X reward points per USD on eligible shopping purchases and seasonal bonus multipliers.")
                        .featured(true)
                        .activeStatus(true)
                        .build(),
                CreditCard.builder()
                        .cardName("VEYORA Cashback Card")
                        .cardCategory(CardCategory.CASHBACK)
                        .tagline("Rewards That Come Back")
                        .description("Straightforward everyday value with transparent cashback accrual across dining, groceries, and digital subscriptions.")
                        .benefits("Flat cashback accrual on eligible demo purchases|No annual fee option|Transparent reward ledger|Easy points redemption from dashboard")
                        .cardColor("#12CE94")
                        .cardImage("card-cashback.jpg")
                        .annualFee(BigDecimal.ZERO)
                        .rewardInformation("Up to 2% cashback on simulated purchases with instant ledger tracking and zero hidden fees.")
                        .featured(true)
                        .activeStatus(true)
                        .build(),
                CreditCard.builder()
                        .cardName("VEYORA Lifestyle Card")
                        .cardCategory(CardCategory.LIFESTYLE)
                        .tagline("Live More, Do More")
                        .description("Curated dining, wellness, and entertainment card experience crafted for modern digital lifestyles.")
                        .benefits("VIP dining & events concept privileges|Streaming & entertainment perks|Real-time in-app alerts|Configurable spending visibility")
                        .cardColor("#823EFF")
                        .cardImage("card-lifestyle.jpg")
                        .annualFee(new BigDecimal("95.00"))
                        .rewardInformation("2X reward points on dining, entertainment, and lifestyle categories.")
                        .featured(true)
                        .activeStatus(true)
                        .build(),
                CreditCard.builder()
                        .cardName("VEYORA Business Card")
                        .cardCategory(CardCategory.BUSINESS)
                        .tagline("Power Your Growth")
                        .description("Built for founders, freelancers, and growing teams seeking streamlined expense separation and high credit capacity.")
                        .benefits("Higher demonstration limit eligibility|Consolidated transaction history|CSV-ready reporting structure|Dedicated admin oversight support")
                        .cardColor("#F8B238")
                        .cardImage("card-business.jpg")
                        .annualFee(new BigDecimal("149.00"))
                        .rewardInformation("2.5X reward points on software, travel, and business services (configurable by tier).")
                        .featured(true)
                        .activeStatus(true)
                        .build()
        ));
    }

    private void seedRewardRules() {
        if (rewardRuleRepository.count() > 0) {
            return;
        }
        rewardRuleRepository.saveAll(List.of(
                RewardRule.builder()
                        .cardTier(ApprovalTierName.PLATINUM)
                        .pointsPerDollar(new BigDecimal("3.00"))
                        .cashbackPercent(new BigDecimal("3.00"))
                        .pointRedemptionValueUsd(new BigDecimal("0.0100"))
                        .minRedemptionPoints(100L)
                        .active(true)
                        .build(),
                RewardRule.builder()
                        .cardTier(ApprovalTierName.GOLD)
                        .pointsPerDollar(new BigDecimal("2.00"))
                        .cashbackPercent(new BigDecimal("2.00"))
                        .pointRedemptionValueUsd(new BigDecimal("0.0100"))
                        .minRedemptionPoints(100L)
                        .active(true)
                        .build(),
                RewardRule.builder()
                        .cardTier(ApprovalTierName.VISA)
                        .pointsPerDollar(new BigDecimal("1.00"))
                        .cashbackPercent(new BigDecimal("1.00"))
                        .pointRedemptionValueUsd(new BigDecimal("0.0100"))
                        .minRedemptionPoints(100L)
                        .active(true)
                        .build()
        ));
    }

    private void seedAdminUserIfConfigured() {
        if (!adminSeedEnabled || !StringUtils.hasText(adminSeedPassword)) {
            return;
        }
        if (userRepository.existsByEmailIgnoreCase(adminSeedEmail)) {
            return;
        }
        Role adminRole = roleRepository.findByName(RoleName.ADMIN)
                .orElseThrow(() -> new IllegalStateException("ADMIN role not seeded"));
        Role userRole = roleRepository.findByName(RoleName.USER)
                .orElseThrow(() -> new IllegalStateException("USER role not seeded"));

        User admin = User.builder()
                .fullName(adminSeedName)
                .email(adminSeedEmail.trim().toLowerCase())
                .phoneNumber("+15550000000")
                .passwordHash(passwordEncoder.encode(adminSeedPassword))
                .roles(Set.of(adminRole, userRole))
                .active(true)
                .build();
        admin = userRepository.save(admin);

        rewardRepository.save(Reward.builder().user(admin).build());
        log.info("Seeded administrator account for email={}", admin.getEmail());
    }
}
