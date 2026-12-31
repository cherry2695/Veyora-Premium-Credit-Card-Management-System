package com.veylora.dto.dashboard;

import com.veylora.dto.application.ApplicationDtos.ApplicationResponse;
import com.veylora.dto.eligibility.EligibilityDtos.ApprovalDecisionResponse;
import com.veylora.dto.eligibility.EligibilityDtos.EligibilityAssessmentResponse;
import com.veylora.dto.notification.NotificationDtos.NotificationResponse;
import com.veylora.dto.reward.RewardDtos.RewardBalanceResponse;
import com.veylora.dto.transaction.TransactionDtos.TransactionResponse;
import com.veylora.dto.user.UserProfileResponse;
import com.veylora.dto.virtualcard.VirtualCardResponse;
import com.veylora.enums.ApplicationStatus;
import com.veylora.enums.ApprovalTierName;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {
    private UserProfileResponse user;
    private ApplicationStatus applicationStatus;
    private String applicationReference;
    private ApprovalTierName approvalTier;
    private BigDecimal assignedCreditLimit;
    private BigDecimal availableCredit;
    private BigDecimal totalSpending;
    private VirtualCardResponse virtualCard;
    private EligibilityAssessmentResponse assessment;
    private ApprovalDecisionResponse approval;
    private List<ApplicationResponse> applicationHistory;
    private List<TransactionResponse> recentTransactions;
    private RewardBalanceResponse rewards;
    private List<NotificationResponse> notifications;
    private long unreadNotificationCount;
    private String dataNotice;
}
