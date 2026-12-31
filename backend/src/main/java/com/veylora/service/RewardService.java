package com.veylora.service;

import com.veylora.dto.common.PagedResponse;
import com.veylora.dto.reward.RewardDtos.*;
import com.veylora.entity.*;
import com.veylora.enums.NotificationType;
import com.veylora.enums.RewardTransactionType;
import com.veylora.enums.TransactionType;
import com.veylora.exception.BadRequestException;
import com.veylora.exception.ResourceNotFoundException;
import com.veylora.mapper.EntityMapper;
import com.veylora.repository.RewardRepository;
import com.veylora.repository.RewardRuleRepository;
import com.veylora.repository.RewardTransactionRepository;
import com.veylora.repository.VirtualCardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class RewardService {

    private static final BigDecimal DEFAULT_POINT_VALUE_USD = new BigDecimal("0.0100");
    private static final BigDecimal HUNDRED = new BigDecimal("100");

    private final RewardRepository rewardRepository;
    private final RewardRuleRepository rewardRuleRepository;
    private final RewardTransactionRepository rewardTransactionRepository;
    private final VirtualCardRepository virtualCardRepository;
    private final NotificationService notificationService;
    private final EntityMapper mapper;

    @Transactional
    public Reward getOrCreateRewardAccount(User user) {
        return rewardRepository.findByUserId(user.getId())
                .orElseGet(() -> rewardRepository.save(Reward.builder().user(user).build()));
    }

    @Transactional(readOnly = true)
    public RewardBalanceResponse getRewardBalance(User user) {
        Reward reward = rewardRepository.findByUserId(user.getId())
                .orElse(Reward.builder().user(user).build());
        BigDecimal estValue = BigDecimal.valueOf(reward.getPointsBalance())
                .multiply(DEFAULT_POINT_VALUE_USD)
                .setScale(2, RoundingMode.HALF_UP);
        return RewardBalanceResponse.builder()
                .pointsBalance(reward.getPointsBalance())
                .totalPointsEarned(reward.getTotalPointsEarned())
                .totalPointsRedeemed(reward.getTotalPointsRedeemed())
                .cashbackBalance(reward.getCashbackBalance())
                .totalCashbackEarned(reward.getTotalCashbackEarned())
                .estimatedPointsValueUsd(estValue)
                .updatedAt(reward.getUpdatedAt())
                .build();
    }

    @Transactional(readOnly = true)
    public PagedResponse<RewardTransactionResponse> getHistory(Long userId, RewardTransactionType type, Pageable pageable) {
        if (type != null) {
            return PagedResponse.from(
                    rewardTransactionRepository.findByUserIdAndRewardTypeOrderByCreatedAtDesc(userId, type, pageable)
                            .map(mapper::toRewardTransactionResponse)
            );
        }
        return PagedResponse.from(
                rewardTransactionRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                        .map(mapper::toRewardTransactionResponse)
        );
    }

    /**
     * Awards points and cashback idempotently for eligible simulated PURCHASE transactions.
     * Prevents duplicate rewards by checking existing reward transactions linked to the source transaction ID.
     */
    @Transactional
    public void awardRewardsForTransaction(Transaction transaction) {
        if (transaction.getTransactionType() != TransactionType.PURCHASE) {
            return;
        }
        if (rewardTransactionRepository.existsBySourceTransactionIdAndRewardType(
                transaction.getId(), RewardTransactionType.POINTS_EARNED)) {
            return;
        }

        RewardRule rule = rewardRuleRepository.findByCardTierAndActiveTrue(transaction.getVirtualCard().getCardTier())
                .orElse(null);
        if (rule == null) {
            return;
        }

        Reward reward = getOrCreateRewardAccount(transaction.getUser());
        long earnedPoints = transaction.getAmount()
                .multiply(rule.getPointsPerDollar())
                .setScale(0, RoundingMode.DOWN)
                .longValue();
        BigDecimal earnedCashback = transaction.getAmount()
                .multiply(rule.getCashbackPercent())
                .divide(HUNDRED, 2, RoundingMode.HALF_UP);

        if (earnedPoints > 0) {
            reward.setPointsBalance(reward.getPointsBalance() + earnedPoints);
            reward.setTotalPointsEarned(reward.getTotalPointsEarned() + earnedPoints);
            rewardTransactionRepository.save(RewardTransaction.builder()
                    .reward(reward)
                    .user(transaction.getUser())
                    .sourceTransaction(transaction)
                    .rewardType(RewardTransactionType.POINTS_EARNED)
                    .pointsDelta(earnedPoints)
                    .cashbackDelta(BigDecimal.ZERO)
                    .description("Earned " + earnedPoints + " points from simulated purchase at " + transaction.getMerchantName())
                    .build());
        }

        if (earnedCashback.compareTo(BigDecimal.ZERO) > 0 &&
                !rewardTransactionRepository.existsBySourceTransactionIdAndRewardType(
                        transaction.getId(), RewardTransactionType.CASHBACK_EARNED)) {
            reward.setCashbackBalance(reward.getCashbackBalance().add(earnedCashback));
            reward.setTotalCashbackEarned(reward.getTotalCashbackEarned().add(earnedCashback));
            rewardTransactionRepository.save(RewardTransaction.builder()
                    .reward(reward)
                    .user(transaction.getUser())
                    .sourceTransaction(transaction)
                    .rewardType(RewardTransactionType.CASHBACK_EARNED)
                    .pointsDelta(0L)
                    .cashbackDelta(earnedCashback)
                    .description(String.format("Earned $%.2f cashback (%s%%) from simulated purchase at %s",
                            earnedCashback, rule.getCashbackPercent(), transaction.getMerchantName()))
                    .build());
        }

        rewardRepository.save(reward);
        if (earnedPoints > 0 || earnedCashback.compareTo(BigDecimal.ZERO) > 0) {
            notificationService.create(
                    transaction.getUser(),
                    "Rewards Earned",
                    String.format("You earned %d reward points and $%.2f cashback on your simulated transaction at %s.",
                            earnedPoints, earnedCashback, transaction.getMerchantName()),
                    NotificationType.REWARD_UPDATE
            );
        }
    }

    @Transactional
    public RedeemPointsResponse redeemPoints(User user, RedeemPointsRequest request) {
        Reward reward = getOrCreateRewardAccount(user);
        long pointsToRedeem = request.getPoints();

        BigDecimal pointValueUsd = DEFAULT_POINT_VALUE_USD;
        long minPoints = 100L;

        if (request.getVirtualCardId() != null) {
            VirtualCard card = virtualCardRepository.findByIdAndUserId(request.getVirtualCardId(), user.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Virtual card not found."));
            RewardRule rule = rewardRuleRepository.findByCardTierAndActiveTrue(card.getCardTier()).orElse(null);
            if (rule != null) {
                pointValueUsd = rule.getPointRedemptionValueUsd();
                minPoints = rule.getMinRedemptionPoints();
            }
        }

        if (pointsToRedeem < minPoints) {
            throw new BadRequestException("Minimum redemption is " + minPoints + " points.");
        }
        if (reward.getPointsBalance() < pointsToRedeem) {
            throw new BadRequestException("Insufficient reward points balance.");
        }

        BigDecimal cashbackCredit = BigDecimal.valueOf(pointsToRedeem)
                .multiply(pointValueUsd)
                .setScale(2, RoundingMode.HALF_UP);

        reward.setPointsBalance(reward.getPointsBalance() - pointsToRedeem);
        reward.setTotalPointsRedeemed(reward.getTotalPointsRedeemed() + pointsToRedeem);
        reward.setCashbackBalance(reward.getCashbackBalance().add(cashbackCredit));
        reward.setTotalCashbackEarned(reward.getTotalCashbackEarned().add(cashbackCredit));
        rewardRepository.save(reward);

        rewardTransactionRepository.save(RewardTransaction.builder()
                .reward(reward)
                .user(user)
                .rewardType(RewardTransactionType.POINTS_REDEEMED)
                .pointsDelta(-pointsToRedeem)
                .cashbackDelta(cashbackCredit)
                .description(String.format("Redeemed %d points for $%.2f cashback credit (demo).",
                        pointsToRedeem, cashbackCredit))
                .build());

        notificationService.create(
                user,
                "Reward Points Redeemed",
                String.format("Redeemed %d points for $%.2f cashback credit.", pointsToRedeem, cashbackCredit),
                NotificationType.REWARD_UPDATE
        );

        return RedeemPointsResponse.builder()
                .pointsRedeemed(pointsToRedeem)
                .cashbackCredited(cashbackCredit)
                .remainingPointsBalance(reward.getPointsBalance())
                .newCashbackBalance(reward.getCashbackBalance())
                .message(String.format("Successfully redeemed %d points for $%.2f demonstration cashback credit.",
                        pointsToRedeem, cashbackCredit))
                .build();
    }
}
