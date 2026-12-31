package com.veylora.service;

import com.veylora.dto.application.ApplicationDtos.ApplicationResponse;
import com.veylora.dto.dashboard.DashboardResponse;
import com.veylora.dto.eligibility.EligibilityDtos.ApprovalDecisionResponse;
import com.veylora.dto.eligibility.EligibilityDtos.EligibilityAssessmentResponse;
import com.veylora.dto.transaction.TransactionDtos.TransactionSummaryResponse;
import com.veylora.dto.virtualcard.VirtualCardResponse;
import com.veylora.entity.CreditApplication;
import com.veylora.entity.User;
import com.veylora.mapper.EntityMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final CreditApplicationService applicationService;
    private final EligibilityService eligibilityService;
    private final VirtualCardService virtualCardService;
    private final TransactionService transactionService;
    private final RewardService rewardService;
    private final NotificationService notificationService;
    private final EntityMapper mapper;

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(User user) {
        Long userId = user.getId();
        Optional<CreditApplication> latestAppOpt = applicationService.getLatestEntityForUser(userId);
        List<ApplicationResponse> history = applicationService.getRecentApplications(userId);
        Optional<VirtualCardResponse> cardOpt = virtualCardService.getLatestCardForUser(userId);
        Optional<EligibilityAssessmentResponse> assessmentOpt = eligibilityService.getLatestForUser(userId);
        TransactionSummaryResponse txSummary = transactionService.getSummary(userId);

        ApprovalDecisionResponse approval = latestAppOpt
                .map(app -> eligibilityService.buildApprovalDecision(app, null))
                .orElse(null);

        VirtualCardResponse card = cardOpt.orElse(null);
        BigDecimal assignedLimit = card != null ? card.getCreditLimit()
                : latestAppOpt.map(CreditApplication::getApprovedCreditLimit).orElse(BigDecimal.ZERO);
        BigDecimal availableCredit = card != null ? card.getAvailableLimit() : BigDecimal.ZERO;

        return DashboardResponse.builder()
                .user(mapper.toUserProfile(user))
                .applicationStatus(latestAppOpt.map(CreditApplication::getStatus).orElse(null))
                .applicationReference(latestAppOpt.map(CreditApplication::getReferenceNumber).orElse(null))
                .approvalTier(card != null ? card.getCardTier()
                        : latestAppOpt.map(CreditApplication::getAssignedTier).orElse(null))
                .assignedCreditLimit(assignedLimit)
                .availableCredit(availableCredit)
                .totalSpending(txSummary.getTotalSpending())
                .virtualCard(card)
                .assessment(assessmentOpt.orElse(null))
                .approval(approval)
                .applicationHistory(history)
                .recentTransactions(txSummary.getRecentTransactions())
                .rewards(rewardService.getRewardBalance(user))
                .notifications(notificationService.getRecentNotifications(userId))
                .unreadNotificationCount(notificationService.countUnread(userId))
                .dataNotice("Virtual cards and transactions shown in VEYLORA are hackathon demonstration data.")
                .build();
    }
}
