package com.veylora.service;

import com.veylora.dto.common.PagedResponse;
import com.veylora.dto.transaction.TransactionDtos.*;
import com.veylora.entity.Transaction;
import com.veylora.entity.User;
import com.veylora.entity.VirtualCard;
import com.veylora.enums.*;
import com.veylora.exception.BadRequestException;
import com.veylora.exception.InsufficientCreditException;
import com.veylora.exception.ResourceNotFoundException;
import com.veylora.mapper.EntityMapper;
import com.veylora.repository.TransactionRepository;
import com.veylora.repository.VirtualCardRepository;
import com.veylora.util.ReferenceGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private static final String DEMO_NOTICE =
            "All transactions displayed are simulated demonstration data for hackathon evaluation.";

    private final TransactionRepository transactionRepository;
    private final VirtualCardRepository virtualCardRepository;
    private final RewardService rewardService;
    private final NotificationService notificationService;
    private final EntityMapper mapper;

    /**
     * Records a simulated demonstration transaction atomically with pessimistic locking
     * on the virtual card to prevent race conditions and overspending beyond available credit.
     */
    @Transactional
    public TransactionResponse createSimulatedTransaction(User user, CreateTransactionRequest request) {
        VirtualCard card = virtualCardRepository.findByIdAndUserIdForUpdate(request.getVirtualCardId(), user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Virtual card not found."));

        if (card.getCardStatus() != VirtualCardStatus.ACTIVE) {
            throw new BadRequestException("CARD_NOT_ACTIVE",
                    "Transactions require an ACTIVE virtual card. Current status: " + card.getCardStatus());
        }

        BigDecimal amount = request.getAmount();
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Transaction amount must be greater than zero.");
        }

        switch (request.getTransactionType()) {
            case PURCHASE -> {
                if (card.getAvailableLimit().compareTo(amount) < 0) {
                    throw new InsufficientCreditException(
                            String.format("Purchase of $%.2f exceeds available demonstration credit limit of $%.2f.",
                                    amount, card.getAvailableLimit())
                    );
                }
                card.setAvailableLimit(card.getAvailableLimit().subtract(amount));
            }
            case REFUND, PAYMENT -> {
                BigDecimal updated = card.getAvailableLimit().add(amount);
                if (updated.compareTo(card.getCreditLimit()) > 0) {
                    updated = card.getCreditLimit();
                }
                card.setAvailableLimit(updated);
            }
        }
        virtualCardRepository.save(card);

        Transaction tx = Transaction.builder()
                .transactionReference(ReferenceGenerator.transactionReference())
                .user(user)
                .virtualCard(card)
                .merchantName(request.getMerchantName().trim())
                .merchantCategory(request.getMerchantCategory())
                .amount(amount)
                .transactionType(request.getTransactionType())
                .transactionStatus(TransactionStatus.COMPLETED)
                .description(request.getDescription())
                .simulated(true)
                .transactionDate(Instant.now())
                .build();
        Transaction saved = transactionRepository.save(tx);

        // Idempotent reward accrual on eligible simulated purchases
        if (saved.getTransactionType() == TransactionType.PURCHASE) {
            rewardService.awardRewardsForTransaction(saved);
        }

        notificationService.create(
                user,
                "Simulated " + saved.getTransactionType() + " Recorded",
                String.format("%s of $%.2f at %s (demo data). Remaining credit: $%.2f.",
                        saved.getTransactionType(), saved.getAmount(), saved.getMerchantName(), card.getAvailableLimit()),
                NotificationType.TRANSACTION_UPDATE
        );

        return mapper.toTransactionResponse(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<TransactionResponse> getUserTransactions(
            Long userId,
            TransactionType type,
            Instant from,
            Instant to,
            Pageable pageable
    ) {
        return PagedResponse.from(
                transactionRepository.findUserTransactions(userId, type, from, to, pageable)
                        .map(mapper::toTransactionResponse)
        );
    }

    @Transactional(readOnly = true)
    public TransactionResponse getUserTransactionById(Long userId, Long id) {
        Transaction tx = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found."));
        return mapper.toTransactionResponse(tx);
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> getRecentTransactions(Long userId) {
        return transactionRepository.findTop5ByUserIdOrderByTransactionDateDesc(userId).stream()
                .map(mapper::toTransactionResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TransactionSummaryResponse getSummary(Long userId) {
        BigDecimal totalSpending = transactionRepository.sumCompletedPurchasesByUser(userId);
        BigDecimal totalCredits = transactionRepository.sumCompletedCreditsByUser(userId);
        List<VirtualCard> cards = virtualCardRepository.findByUserIdOrderByCreatedAtDesc(userId);

        BigDecimal totalLimit = cards.stream()
                .map(VirtualCard::getCreditLimit)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal remaining = cards.stream()
                .map(VirtualCard::getAvailableLimit)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal netUsed = totalLimit.subtract(remaining);
        if (netUsed.compareTo(BigDecimal.ZERO) < 0) {
            netUsed = BigDecimal.ZERO;
        }

        return TransactionSummaryResponse.builder()
                .totalSpending(totalSpending)
                .totalRefundsAndPayments(totalCredits)
                .netBalanceUsed(netUsed)
                .totalCreditLimit(totalLimit)
                .remainingCredit(remaining)
                .recentTransactions(getRecentTransactions(userId))
                .dataNotice(DEMO_NOTICE)
                .build();
    }

    @Transactional(readOnly = true)
    public PagedResponse<TransactionResponse> getAllTransactionsForAdmin(Pageable pageable) {
        return PagedResponse.from(
                transactionRepository.findAll(pageable).map(mapper::toTransactionResponse)
        );
    }
}
