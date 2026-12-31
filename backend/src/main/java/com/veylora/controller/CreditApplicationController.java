package com.veylora.controller;

import com.veylora.dto.application.ApplicationDtos.*;
import com.veylora.dto.common.PageableUtils;
import com.veylora.dto.common.PagedResponse;
import com.veylora.dto.eligibility.EligibilityDtos.ApprovalDecisionResponse;
import com.veylora.entity.CreditApplication;
import com.veylora.entity.User;
import com.veylora.exception.ResourceNotFoundException;
import com.veylora.repository.CreditApplicationRepository;
import com.veylora.security.SecurityContextHelper;
import com.veylora.service.CreditApplicationService;
import com.veylora.service.EligibilityService;
import com.veylora.service.UserService;
import com.veylora.util.RequestUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/applications")
@RequiredArgsConstructor
@Tag(name = "Applications", description = "Credit card application submission, tracking, updates, and cancellation")
public class CreditApplicationController {

    private final CreditApplicationService applicationService;
    private final CreditApplicationRepository applicationRepository;
    private final EligibilityService eligibilityService;
    private final UserService userService;
    private final SecurityContextHelper securityHelper;

    @PostMapping
    @Operation(summary = "Submit a new credit card application")
    public ResponseEntity<ApplicationResponse> submit(
            @Valid @RequestBody CreateApplicationRequest request,
            HttpServletRequest http
    ) {
        User user = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(applicationService.submitApplication(user, request, RequestUtil.clientIp(http)));
    }

    @GetMapping
    @Operation(summary = "Get logged-in user's application history (paginated)")
    public ResponseEntity<PagedResponse<ApplicationResponse>> listMine(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(
                applicationService.getUserApplications(securityHelper.getCurrentUserId(), PageableUtils.of(page, size))
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get application details by ID")
    public ResponseEntity<ApplicationResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(applicationService.getUserApplicationById(securityHelper.getCurrentUserId(), id));
    }

    @GetMapping("/reference/{reference}")
    @Operation(summary = "Get application details by reference number")
    public ResponseEntity<ApplicationResponse> getByReference(@PathVariable String reference) {
        return ResponseEntity.ok(applicationService.getUserApplicationByReference(securityHelper.getCurrentUserId(), reference));
    }

    @GetMapping("/{id}/status")
    @Operation(summary = "Track application status by ID")
    public ResponseEntity<ApplicationStatusResponse> getStatus(@PathVariable Long id) {
        return ResponseEntity.ok(applicationService.getApplicationStatus(securityHelper.getCurrentUserId(), id));
    }

    @GetMapping("/reference/{reference}/approval")
    @Operation(summary = "Get approval decision details for an application reference")
    public ResponseEntity<ApprovalDecisionResponse> getApprovalByReference(@PathVariable String reference) {
        Long userId = securityHelper.getCurrentUserId();
        CreditApplication app = applicationRepository.findByReferenceNumberAndUserId(reference, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with reference: " + reference));
        return ResponseEntity.ok(eligibilityService.buildApprovalDecision(app, null));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update permitted fields on a pending application")
    public ResponseEntity<ApplicationResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateApplicationRequest request
    ) {
        return ResponseEntity.ok(applicationService.updatePermittedFields(securityHelper.getCurrentUserId(), id, request));
    }

    @PostMapping("/{id}/cancel")
    @Operation(summary = "Cancel a pending application")
    public ResponseEntity<ApplicationResponse> cancel(@PathVariable Long id, HttpServletRequest http) {
        User user = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(applicationService.cancelApplication(user, id, RequestUtil.clientIp(http)));
    }
}
