package com.veylora.dto.transaction;

import com.veylora.enums.TransactionStatus;
import com.veylora.enums.TransactionType;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public class TransactionDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateTransactionRequest {
        @NotNull(message = "Virtual card ID is required.")
        private Long virtualCardId;

        @NotBlank(message = "Merchant name is required.")
        @Size(max = 160)
        private String merchantName;

        @Size(max = 64)
        private String merchantCategory;

        @NotNull(message = "Transaction amount is required.")
        @DecimalMin(value = "0.01", message = "Amount must be greater than zero.")
        private BigDecimal amount;

        @NotNull(message = "Transaction type is required.")
        private TransactionType transactionType;

        @Size(max = 500)
        private String description;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TransactionResponse {
        private Long id;
        private String transactionReference;
        private Long userId;
        private Long virtualCardId;
        private String maskedCardNumber;
        private String merchantName;
        private String merchantCategory;
        private BigDecimal amount;
        private TransactionType transactionType;
        private TransactionStatus transactionStatus;
        private String description;
        private boolean simulated;
        private Instant transactionDate;
        private Instant createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TransactionSummaryResponse {
        private BigDecimal totalSpending;
        private BigDecimal totalRefundsAndPayments;
        private BigDecimal netBalanceUsed;
        private BigDecimal totalCreditLimit;
        private BigDecimal remainingCredit;
        private List<TransactionResponse> recentTransactions;
        private String dataNotice;
    }
}
