package com.veylora.dto.reward;

import com.veylora.enums.RewardTransactionType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

public class RewardDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RewardBalanceResponse {
        private Long pointsBalance;
        private Long totalPointsEarned;
        private Long totalPointsRedeemed;
        private BigDecimal cashbackBalance;
        private BigDecimal totalCashbackEarned;
        private BigDecimal estimatedPointsValueUsd;
        private Instant updatedAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RewardTransactionResponse {
        private Long id;
        private Long sourceTransactionId;
        private RewardTransactionType rewardType;
        private Long pointsDelta;
        private BigDecimal cashbackDelta;
        private String description;
        private Instant createdAt;
    }

    @Data
    public static class RedeemPointsRequest {
        @NotNull(message = "Points to redeem is required.")
        @Min(value = 100, message = "Minimum redemption is 100 points.")
        private Long points;

        private Long virtualCardId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RedeemPointsResponse {
        private Long pointsRedeemed;
        private BigDecimal cashbackCredited;
        private Long remainingPointsBalance;
        private BigDecimal newCashbackBalance;
        private String message;
    }
}
