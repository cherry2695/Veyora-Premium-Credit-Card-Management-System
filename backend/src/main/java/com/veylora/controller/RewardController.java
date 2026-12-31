package com.veylora.controller;

import com.veylora.dto.common.PageableUtils;
import com.veylora.dto.common.PagedResponse;
import com.veylora.dto.reward.RewardDtos.*;
import com.veylora.entity.User;
import com.veylora.enums.RewardTransactionType;
import com.veylora.security.SecurityContextHelper;
import com.veylora.service.RewardService;
import com.veylora.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/rewards")
@RequiredArgsConstructor
@Tag(name = "Rewards", description = "Reward points balance, cashback history, and points redemption")
public class RewardController {

    private final RewardService rewardService;
    private final UserService userService;
    private final SecurityContextHelper securityHelper;

    @GetMapping
    @Operation(summary = "Get reward points and cashback balance")
    public ResponseEntity<RewardBalanceResponse> getBalance() {
        User user = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(rewardService.getRewardBalance(user));
    }

    @GetMapping("/history")
    @Operation(summary = "Get reward points and cashback history (paginated)")
    public ResponseEntity<PagedResponse<RewardTransactionResponse>> getHistory(
            @RequestParam(required = false) RewardTransactionType type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(
                rewardService.getHistory(securityHelper.getCurrentUserId(), type, PageableUtils.of(page, size))
        );
    }

    @PostMapping("/redeem")
    @Operation(summary = "Redeem available reward points for demonstration cashback credit")
    public ResponseEntity<RedeemPointsResponse> redeem(@Valid @RequestBody RedeemPointsRequest request) {
        User user = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(rewardService.redeemPoints(user, request));
    }
}
