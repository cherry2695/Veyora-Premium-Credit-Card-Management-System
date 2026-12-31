package com.veylora.controller;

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
import com.veylora.entity.User;
import com.veylora.enums.ApplicationStatus;
import com.veylora.security.SecurityContextHelper;
import com.veylora.service.AdminService;
import com.veylora.service.UserService;
import com.veylora.util.RequestUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "Protected administrative operations (requires ADMIN role)")
public class AdminController {

    private final AdminService adminService;
    private final UserService userService;
    private final SecurityContextHelper securityHelper;

    @GetMapping("/users")
    @Operation(summary = "List registered users (paginated, searchable)")
    public ResponseEntity<PagedResponse<AdminUserResponse>> listUsers(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(adminService.listUsers(q, PageableUtils.of(page, size, Sort.by("createdAt").descending())));
    }

    @GetMapping("/users/{id}")
    @Operation(summary = "Get user details by ID")
    public ResponseEntity<AdminUserResponse> getUser(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.getUserById(id));
    }

    @GetMapping("/applications")
    @Operation(summary = "List and filter all credit applications")
    public ResponseEntity<PagedResponse<ApplicationResponse>> listApplications(
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(
                adminService.listApplications(status, q, PageableUtils.of(page, size, Sort.by("createdAt").descending()))
        );
    }

    @GetMapping("/applications/{id}")
    @Operation(summary = "Get credit application details by ID")
    public ResponseEntity<ApplicationResponse> getApplication(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.getApplicationById(id));
    }

    @PatchMapping("/applications/{id}/approve")
    @Operation(summary = "Approve an application and issue a demonstration virtual card")
    public ResponseEntity<ApplicationResponse> approve(
            @PathVariable Long id,
            @RequestBody(required = false) AdminReviewRequest request,
            HttpServletRequest http
    ) {
        User admin = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(adminService.approveApplication(admin, id, request, RequestUtil.clientIp(http)));
    }

    @PatchMapping("/applications/{id}/reject")
    @Operation(summary = "Reject an application")
    public ResponseEntity<ApplicationResponse> reject(
            @PathVariable Long id,
            @RequestBody(required = false) AdminReviewRequest request,
            HttpServletRequest http
    ) {
        User admin = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(adminService.rejectApplication(admin, id, request, RequestUtil.clientIp(http)));
    }

    @PatchMapping("/applications/{id}/request-documents")
    @Operation(summary = "Request additional documents for an application")
    public ResponseEntity<ApplicationResponse> requestDocuments(
            @PathVariable Long id,
            @RequestBody(required = false) AdminReviewRequest request,
            HttpServletRequest http
    ) {
        User admin = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(adminService.requestDocuments(admin, id, request, RequestUtil.clientIp(http)));
    }

    @PatchMapping("/applications/{id}/status")
    @Operation(summary = "Update application status")
    public ResponseEntity<ApplicationResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody AdminStatusUpdateRequest request,
            HttpServletRequest http
    ) {
        User admin = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(adminService.updateApplicationStatus(admin, id, request, RequestUtil.clientIp(http)));
    }

    @GetMapping("/statistics")
    @Operation(summary = "Get platform overview statistics")
    public ResponseEntity<PlatformStatisticsResponse> getStatistics() {
        return ResponseEntity.ok(adminService.getStatistics());
    }

    @GetMapping("/transactions")
    @Operation(summary = "View all simulated transactions (paginated)")
    public ResponseEntity<PagedResponse<TransactionResponse>> listTransactions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(adminService.listAllTransactions(PageableUtils.of(page, size, Sort.by("transactionDate").descending())));
    }

    @PostMapping("/cards")
    @Operation(summary = "Create a new credit card category entry")
    public ResponseEntity<CreditCardResponse> createCard(
            @Valid @RequestBody CreditCardUpsertRequest request,
            HttpServletRequest http
    ) {
        User admin = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createCardCategory(admin, request, RequestUtil.clientIp(http)));
    }

    @PutMapping("/cards/{id}")
    @Operation(summary = "Update a credit card category entry")
    public ResponseEntity<CreditCardResponse> updateCard(
            @PathVariable Long id,
            @Valid @RequestBody CreditCardUpsertRequest request,
            HttpServletRequest http
    ) {
        User admin = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(adminService.updateCardCategory(admin, id, request, RequestUtil.clientIp(http)));
    }

    @DeleteMapping("/cards/{id}")
    @Operation(summary = "Deactivate a credit card category entry")
    public ResponseEntity<Void> deactivateCard(@PathVariable Long id, HttpServletRequest http) {
        User admin = userService.getEntityById(securityHelper.getCurrentUserId());
        adminService.deactivateCardCategory(admin, id, RequestUtil.clientIp(http));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/eligibility-rules")
    @Operation(summary = "List all configurable eligibility rules")
    public ResponseEntity<List<EligibilityRuleResponse>> listRules() {
        return ResponseEntity.ok(adminService.listEligibilityRules());
    }

    @PutMapping("/eligibility-rules/{id}")
    @Operation(summary = "Update a configurable eligibility rule")
    public ResponseEntity<EligibilityRuleResponse> updateRule(
            @PathVariable Long id,
            @Valid @RequestBody UpdateEligibilityRuleRequest request,
            HttpServletRequest http
    ) {
        User admin = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(adminService.updateEligibilityRule(admin, id, request, RequestUtil.clientIp(http)));
    }

    @GetMapping("/approval-tiers")
    @Operation(summary = "List configurable approval tiers")
    public ResponseEntity<List<ApprovalTierResponse>> listTiers() {
        return ResponseEntity.ok(adminService.listApprovalTiers());
    }

    @PutMapping("/approval-tiers/{id}")
    @Operation(summary = "Update an approval tier threshold or limit")
    public ResponseEntity<ApprovalTierResponse> updateTier(
            @PathVariable Long id,
            @Valid @RequestBody UpdateApprovalTierRequest request,
            HttpServletRequest http
    ) {
        User admin = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(adminService.updateApprovalTier(admin, id, request, RequestUtil.clientIp(http)));
    }

    @GetMapping("/audit-logs")
    @Operation(summary = "View administrative and platform audit logs")
    public ResponseEntity<PagedResponse<AuditLogResponse>> listAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(adminService.listAuditLogs(page, size));
    }

    @PostMapping("/notifications")
    @Operation(summary = "Send an in-app notification to a user")
    public ResponseEntity<NotificationResponse> sendNotification(
            @Valid @RequestBody CreateNotificationRequest request,
            HttpServletRequest http
    ) {
        User admin = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.sendNotification(admin, request, RequestUtil.clientIp(http)));
    }
}
