package com.veylora.service;

import com.veylora.dto.admin.AdminDtos.*;
import com.veylora.dto.application.ApplicationDtos.ApplicationResponse;
import com.veylora.dto.card.CreditCardDtos.CreditCardResponse;
import com.veylora.dto.card.CreditCardDtos.CreditCardUpsertRequest;
import com.veylora.dto.common.PageableUtils;
import com.veylora.dto.common.PagedResponse;
import com.veylora.dto.eligibility.EligibilityDtos.*;
import com.veylora.dto.notification.NotificationDtos.CreateNotificationRequest;
import com.veylora.dto.notification.NotificationDtos.NotificationResponse;
import com.veylora.dto.transaction.TransactionDtos.TransactionResponse;
import com.veylora.dto.user.UserDtos.AdminUserResponse;
import com.veylora.entity.ApprovalTier;
import com.veylora.entity.CreditApplication;
import com.veylora.entity.User;
import com.veylora.enums.*;
import com.veylora.exception.ResourceNotFoundException;
import com.veylora.mapper.EntityMapper;
import com.veylora.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final CreditApplicationRepository applicationRepository;
    private final VirtualCardRepository virtualCardRepository;
    private final TransactionRepository transactionRepository;
    private final EligibilityService eligibilityService;
    private final VirtualCardService virtualCardService;
    private final CreditCardService creditCardService;
    private final TransactionService transactionService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final EntityMapper mapper;

    @Transactional(readOnly = true)
    public PagedResponse<AdminUserResponse> listUsers(String query, Pageable pageable) {
        return PagedResponse.from(
                userRepository.searchUsers(query, pageable).map(mapper::toAdminUser)
        );
    }

    @Transactional(readOnly = true)
    public AdminUserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return mapper.toAdminUser(user);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ApplicationResponse> listApplications(ApplicationStatus status, String query, Pageable pageable) {
        return PagedResponse.from(
                applicationRepository.searchApplications(status, query, pageable).map(mapper::toApplicationResponse)
        );
    }

    @Transactional(readOnly = true)
    public ApplicationResponse getApplicationById(Long id) {
        CreditApplication app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + id));
        return mapper.toApplicationResponse(app);
    }

    @Transactional
    public ApplicationResponse approveApplication(User admin, Long id, AdminReviewRequest request, String ipAddress) {
        CreditApplication app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + id));

        int score = app.getEligibilityScore() != null ? app.getEligibilityScore() : 150;
        ApprovalTier tier = eligibilityService.resolveTierOrDefault(score, ApprovalTierName.VISA);

        app.setStatus(ApplicationStatus.APPROVED);
        app.setAssignedTier(tier.getTierName());
        app.setApprovedCreditLimit(tier.getCreditLimit());
        app.setReviewNotes(request != null ? request.getNotes() : "Approved by administrator.");
        app.setReviewedBy(admin);
        app.setReviewedAt(Instant.now());
        CreditApplication saved = applicationRepository.save(app);

        virtualCardService.createForApprovedApplication(saved, tier.getTierName(), tier.getCreditLimit());

        notificationService.create(
                saved.getUser(),
                "Application Approved",
                String.format("Your application %s has been approved for the %s tier ($%,.0f limit).",
                        saved.getReferenceNumber(), tier.getTierName(), tier.getCreditLimit()),
                NotificationType.APPLICATION_APPROVED
        );
        auditLogService.record(admin, "ADMIN_APPROVE_APPLICATION", "CREDIT_APPLICATION",
                saved.getReferenceNumber(), "Assigned tier: " + tier.getTierName() + ", limit: " + tier.getCreditLimit(), ipAddress);

        return mapper.toApplicationResponse(saved);
    }

    @Transactional
    public ApplicationResponse rejectApplication(User admin, Long id, AdminReviewRequest request, String ipAddress) {
        CreditApplication app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + id));

        app.setStatus(ApplicationStatus.REJECTED);
        app.setAssignedTier(null);
        app.setApprovedCreditLimit(null);
        app.setReviewNotes(request != null ? request.getNotes() : "Rejected after administrator review.");
        app.setReviewedBy(admin);
        app.setReviewedAt(Instant.now());
        CreditApplication saved = applicationRepository.save(app);

        notificationService.create(
                saved.getUser(),
                "Application Decision",
                "Your application " + saved.getReferenceNumber() + " could not be approved at this time.",
                NotificationType.APPLICATION_REJECTED
        );
        auditLogService.record(admin, "ADMIN_REJECT_APPLICATION", "CREDIT_APPLICATION",
                saved.getReferenceNumber(), saved.getReviewNotes(), ipAddress);

        return mapper.toApplicationResponse(saved);
    }

    @Transactional
    public ApplicationResponse requestDocuments(User admin, Long id, AdminReviewRequest request, String ipAddress) {
        CreditApplication app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + id));

        app.setStatus(ApplicationStatus.DOCUMENTS_REQUIRED);
        app.setReviewNotes(request != null && request.getNotes() != null
                ? request.getNotes()
                : "Please provide additional income and identity verification documents.");
        app.setReviewedBy(admin);
        app.setReviewedAt(Instant.now());
        CreditApplication saved = applicationRepository.save(app);

        notificationService.create(
                saved.getUser(),
                "Additional Documents Required",
                "Action needed for application " + saved.getReferenceNumber() + ": " + saved.getReviewNotes(),
                NotificationType.DOCUMENTS_REQUIRED
        );
        auditLogService.record(admin, "ADMIN_REQUEST_DOCUMENTS", "CREDIT_APPLICATION",
                saved.getReferenceNumber(), saved.getReviewNotes(), ipAddress);

        return mapper.toApplicationResponse(saved);
    }

    @Transactional
    public ApplicationResponse updateApplicationStatus(User admin, Long id, AdminStatusUpdateRequest request, String ipAddress) {
        CreditApplication app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + id));
        app.setStatus(request.getStatus());
        if (request.getNotes() != null) {
            app.setReviewNotes(request.getNotes());
        }
        app.setReviewedBy(admin);
        app.setReviewedAt(Instant.now());
        CreditApplication saved = applicationRepository.save(app);

        notificationService.create(
                saved.getUser(),
                "Application Status Updated",
                "Your application " + saved.getReferenceNumber() + " status is now: " + saved.getStatus(),
                NotificationType.APPLICATION_STATUS_CHANGED
        );
        auditLogService.record(admin, "ADMIN_UPDATE_STATUS", "CREDIT_APPLICATION",
                saved.getReferenceNumber(), "New status: " + saved.getStatus(), ipAddress);

        return mapper.toApplicationResponse(saved);
    }

    @Transactional(readOnly = true)
    public PlatformStatisticsResponse getStatistics() {
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (ApplicationStatus st : ApplicationStatus.values()) {
            byStatus.put(st.name(), applicationRepository.countByStatus(st));
        }
        long pending = byStatus.getOrDefault(ApplicationStatus.SUBMITTED.name(), 0L)
                + byStatus.getOrDefault(ApplicationStatus.UNDER_REVIEW.name(), 0L);

        BigDecimal totalSpent = transactionRepository.sumAllCompletedPurchases();

        return PlatformStatisticsResponse.builder()
                .totalUsers(userRepository.count())
                .totalApplications(applicationRepository.count())
                .pendingApplications(pending)
                .approvedApplications(byStatus.getOrDefault(ApplicationStatus.APPROVED.name(), 0L))
                .rejectedApplications(byStatus.getOrDefault(ApplicationStatus.REJECTED.name(), 0L))
                .documentsRequiredApplications(byStatus.getOrDefault(ApplicationStatus.DOCUMENTS_REQUIRED.name(), 0L))
                .activeVirtualCards(virtualCardRepository.countByCardStatus(VirtualCardStatus.ACTIVE))
                .totalTransactions(transactionRepository.count())
                .totalSimulatedSpending(totalSpent)
                .applicationsByStatus(byStatus)
                .build();
    }

    @Transactional(readOnly = true)
    public PagedResponse<TransactionResponse> listAllTransactions(Pageable pageable) {
        return transactionService.getAllTransactionsForAdmin(pageable);
    }

    @Transactional
    public CreditCardResponse createCardCategory(User admin, CreditCardUpsertRequest req, String ipAddress) {
        CreditCardResponse created = creditCardService.createCard(req);
        auditLogService.record(admin, "ADMIN_CREATE_CARD_CATEGORY", "CREDIT_CARD",
                String.valueOf(created.getId()), "Created card: " + created.getCardName(), ipAddress);
        return created;
    }

    @Transactional
    public CreditCardResponse updateCardCategory(User admin, Long id, CreditCardUpsertRequest req, String ipAddress) {
        CreditCardResponse updated = creditCardService.updateCard(id, req);
        auditLogService.record(admin, "ADMIN_UPDATE_CARD_CATEGORY", "CREDIT_CARD",
                String.valueOf(id), "Updated card: " + updated.getCardName(), ipAddress);
        return updated;
    }

    @Transactional
    public void deactivateCardCategory(User admin, Long id, String ipAddress) {
        creditCardService.deactivateCard(id);
        auditLogService.record(admin, "ADMIN_DEACTIVATE_CARD_CATEGORY", "CREDIT_CARD",
                String.valueOf(id), "Deactivated card category", ipAddress);
    }

    @Transactional(readOnly = true)
    public List<EligibilityRuleResponse> listEligibilityRules() {
        return eligibilityService.getAllRules();
    }

    @Transactional
    public EligibilityRuleResponse updateEligibilityRule(User admin, Long ruleId, UpdateEligibilityRuleRequest req, String ipAddress) {
        EligibilityRuleResponse updated = eligibilityService.updateRule(ruleId, req);
        auditLogService.record(admin, "ADMIN_UPDATE_ELIGIBILITY_RULE", "ELIGIBILITY_RULE",
                String.valueOf(ruleId), "Updated rule " + updated.getRuleCode() + " score=" + updated.getScoreAwarded(), ipAddress);
        return updated;
    }

    @Transactional(readOnly = true)
    public List<ApprovalTierResponse> listApprovalTiers() {
        return eligibilityService.getActiveTiers();
    }

    @Transactional
    public ApprovalTierResponse updateApprovalTier(User admin, Long tierId, UpdateApprovalTierRequest req, String ipAddress) {
        ApprovalTierResponse updated = eligibilityService.updateTier(tierId, req);
        auditLogService.record(admin, "ADMIN_UPDATE_APPROVAL_TIER", "APPROVAL_TIER",
                String.valueOf(tierId), "Updated tier " + updated.getTierName() + " limit=" + updated.getCreditLimit(), ipAddress);
        return updated;
    }

    @Transactional(readOnly = true)
    public PagedResponse<AuditLogResponse> listAuditLogs(int page, int size) {
        return auditLogService.listAuditLogs(PageableUtils.of(page, size));
    }

    @Transactional
    public NotificationResponse sendNotification(User admin, CreateNotificationRequest req, String ipAddress) {
        User target = userRepository.findById(req.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Target user not found."));
        NotificationResponse n = notificationService.create(target, req.getTitle(), req.getMessage(), req.getNotificationType());
        auditLogService.record(admin, "ADMIN_SEND_NOTIFICATION", "NOTIFICATION",
                String.valueOf(n.getId()), "Sent to userId=" + target.getId(), ipAddress);
        return n;
    }
}
