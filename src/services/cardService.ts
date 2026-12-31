import type { ApprovalDecision, CardCatalogItem, IssuedCardDetails } from '../types/veyora';
import { apiRequest, GATEWAY_ROUTES } from './api';
import { API_CONFIG } from './config';
import { CARD_CATALOG, mockGetApprovalDecision, mockGetIssuedCard } from './mockAdapter';

/** Returns the static card showcase catalog (safe for UI presentation). */
export function getCardCatalog(): CardCatalogItem[] {
  return CARD_CATALOG;
}

export async function getApprovalDecision(reference: string): Promise<ApprovalDecision> {
  if (API_CONFIG.useMockApi) {
    return mockGetApprovalDecision(reference);
  }
  return apiRequest<ApprovalDecision>(GATEWAY_ROUTES.approvalDecision(reference));
}

export async function getIssuedCard(reference: string): Promise<IssuedCardDetails | null> {
  if (API_CONFIG.useMockApi) {
    return mockGetIssuedCard(reference);
  }
  return apiRequest<IssuedCardDetails | null>(GATEWAY_ROUTES.issuedCard(reference));
}
