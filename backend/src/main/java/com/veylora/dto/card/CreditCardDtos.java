package com.veylora.dto.card;

import com.veylora.enums.CardCategory;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public class CreditCardDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreditCardResponse {
        private Long id;
        private String cardName;
        private CardCategory cardCategory;
        private String tagline;
        private String description;
        private List<String> benefits;
        private String cardColor;
        private String cardImage;
        private BigDecimal annualFee;
        private String rewardInformation;
        private boolean featured;
        private boolean activeStatus;
        private Instant createdAt;
        private Instant updatedAt;
    }

    @Data
    public static class CreditCardUpsertRequest {
        @NotBlank(message = "Card name is required.")
        private String cardName;

        @NotNull(message = "Card category is required.")
        private CardCategory cardCategory;

        private String tagline;

        @NotBlank(message = "Description is required.")
        private String description;

        @NotBlank(message = "Benefits are required (pipe-separated).")
        private String benefits;

        @NotBlank(message = "Card color is required.")
        private String cardColor;

        private String cardImage;

        @NotNull(message = "Annual fee is required.")
        @DecimalMin(value = "0.00", message = "Annual fee cannot be negative.")
        private BigDecimal annualFee;

        @NotBlank(message = "Reward information is required.")
        private String rewardInformation;

        private boolean featured;
        private boolean activeStatus = true;
    }
}
