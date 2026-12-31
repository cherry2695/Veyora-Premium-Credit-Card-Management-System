package com.veylora.controller;

import com.veylora.dto.common.PageableUtils;
import com.veylora.dto.common.PagedResponse;
import com.veylora.dto.transaction.TransactionDtos.*;
import com.veylora.entity.User;
import com.veylora.enums.TransactionType;
import com.veylora.security.SecurityContextHelper;
import com.veylora.service.TransactionService;
import com.veylora.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;

@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
@Tag(name = "Transactions", description = "Simulated demonstration transactions and spending summary")
public class TransactionController {

    private final TransactionService transactionService;
    private final UserService userService;
    private final SecurityContextHelper securityHelper;

    @PostMapping
    @Operation(summary = "Create a simulated demonstration transaction (PURCHASE, REFUND, PAYMENT)")
    public ResponseEntity<TransactionResponse> createSimulated(@Valid @RequestBody CreateTransactionRequest request) {
        User user = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(transactionService.createSimulatedTransaction(user, request));
    }

    @GetMapping
    @Operation(summary = "Get transaction history with optional type/date filters and pagination")
    public ResponseEntity<PagedResponse<TransactionResponse>> list(
            @RequestParam(required = false) TransactionType type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(
                transactionService.getUserTransactions(
                        securityHelper.getCurrentUserId(),
                        type,
                        from,
                        to,
                        PageableUtils.of(page, size, Sort.by("transactionDate").descending())
                )
        );
    }

    @GetMapping("/summary")
    @Operation(summary = "Get total spending, remaining credit, and recent simulated transactions")
    public ResponseEntity<TransactionSummaryResponse> getSummary() {
        return ResponseEntity.ok(transactionService.getSummary(securityHelper.getCurrentUserId()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get transaction details by ID")
    public ResponseEntity<TransactionResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(transactionService.getUserTransactionById(securityHelper.getCurrentUserId(), id));
    }
}
