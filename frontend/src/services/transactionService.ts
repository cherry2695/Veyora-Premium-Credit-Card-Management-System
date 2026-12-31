import { apiRequest, GATEWAY_ROUTES } from './api';

export interface SimulatedTransaction {
  id: number;
  transactionReference: string;
  virtualCardId: number;
  maskedCardNumber: string;
  merchantName: string;
  merchantCategory?: string;
  amount: number;
  transactionType: 'PURCHASE' | 'REFUND' | 'PAYMENT';
  transactionStatus: 'COMPLETED' | 'PENDING' | 'DECLINED' | 'REVERSED';
  description?: string;
  simulated: boolean;
  transactionDate: string;
}

export interface TransactionSummary {
  totalSpending: number;
  totalRefundsAndPayments: number;
  netBalanceUsed: number;
  totalCreditLimit: number;
  remainingCredit: number;
  recentTransactions: SimulatedTransaction[];
  dataNotice: string;
}

export async function getTransactions(page = 0, size = 10, type?: string): Promise<{ content: SimulatedTransaction[]; totalElements: number }> {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (type) params.set('type', type);
  return apiRequest<{ content: SimulatedTransaction[]; totalElements: number }>(`${GATEWAY_ROUTES.transactions}?${params.toString()}`);
}

export async function getTransactionSummary(): Promise<TransactionSummary> {
  return apiRequest<TransactionSummary>(GATEWAY_ROUTES.transactionSummary);
}

export async function createSimulatedTransaction(payload: {
  virtualCardId: number;
  merchantName: string;
  merchantCategory?: string;
  amount: number;
  transactionType: 'PURCHASE' | 'REFUND' | 'PAYMENT';
  description?: string;
}): Promise<SimulatedTransaction> {
  return apiRequest<SimulatedTransaction>(GATEWAY_ROUTES.transactions, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
