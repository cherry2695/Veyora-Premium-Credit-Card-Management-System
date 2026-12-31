package com.veylora.controller;

import com.veylora.dto.common.PageableUtils;
import com.veylora.dto.common.PagedResponse;
import com.veylora.dto.eligibility.EligibilityDtos.*;
import com.veylora.entity.User;
import com.veylora.security.SecurityContextHelper;
import com.veylora.service.EligibilityService;
import com.veylora.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/eligibility")
@RequiredArgsConstructor
@Tag(name = "Eligibility Engine", description = "Configurable scoring rules, official approval tiers, and assessments")
public class EligibilityController {

    private final EligibilityService eligibilityService;
    private final UserService userService;
    private final SecurityContextHelper securityHelper;

    @PostMapping("/check")
    @Operation(summary = "Calculate eligibility score, recommended tier, and transparent reason codes")
    public ResponseEntity<EligibilityAssessmentResponse> checkEligibility(
            @Valid @RequestBody EligibilityCheckRequest request
    ) {
        User user = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(eligibilityService.checkEligibility(user, request));
    }

    @GetMapping("/history")
    @Operation(summary = "Get logged-in user's eligibility assessment history")
    public ResponseEntity<PagedResponse<EligibilityAssessmentResponse>> getHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(
                eligibilityService.getHistory(securityHelper.getCurrentUserId(), PageableUtils.of(page, size))
        );
    }

    @GetMapping("/assessment/{reference}")
    @Operation(summary = "Get eligibility assessment explanation for a specific application reference")
    public ResponseEntity<EligibilityAssessmentResponse> getByReference(@PathVariable String reference) {
        return ResponseEntity.ok(eligibilityService.getByReference(securityHelper.getCurrentUserId(), reference));
    }

    @GetMapping("/rules")
    @Operation(summary = "List active configurable eligibility rules")
    public ResponseEntity<List<EligibilityRuleResponse>> getActiveRules() {
        return ResponseEntity.ok(eligibilityService.getActiveRules());
    }

    @GetMapping("/tiers")
    @Operation(summary = "List official approval tiers (Platinum $40k/500, Gold $20k/300, Visa $10k/150)")
    public ResponseEntity<List<ApprovalTierResponse>> getActiveTiers() {
        return ResponseEntity.ok(eligibilityService.getActiveTiers());
    }
}
