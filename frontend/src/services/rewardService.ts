import { apiRequest, GATEWAY_ROUTES } from './api';

export interface RewardBalance {
  pointsBalance: number;
  totalPointsEarned: number;
  totalPointsRedeemed: number;
  cashbackBalance: number;
  totalCashbackEarned: number;
  estimatedPointsValueUsd: number;
  updatedAt: string;
}

export interface RewardHistoryItem {
  id: number;
  sourceTransactionId: number | null;
  rewardType: string;
  pointsDelta: number;
  cashbackDelta: number;
  description: string;
  createdAt: string;
}

export async function getRewardBalance(): Promise<RewardBalance> {
  return apiRequest<RewardBalance>(GATEWAY_ROUTES.rewards);
}

export async function getRewardHistory(page = 0, size = 10): Promise<{ content: RewardHistoryItem[]; totalElements: number }> {
  return apiRequest<{ content: RewardHistoryItem[]; totalElements: number }>(
    `${GATEWAY_ROUTES.rewardsHistory}?page=${page}&size=${size}`
  );
}

export async function redeemRewardPoints(points: number, virtualCardId?: number) {
  return apiRequest<{
    pointsRedeemed: number;
    cashbackCredited: number;
    remainingPointsBalance: number;
    newCashbackBalance: number;
    message: string;
  }>(GATEWAY_ROUTES.rewardsRedeem, {
    method: 'POST',
    body: JSON.stringify({ points, virtualCardId }),
  });
}
