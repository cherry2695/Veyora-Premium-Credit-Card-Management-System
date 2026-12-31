import type { ApplicationStatus, ApprovalDecision, CardCatalogItem, CardTier, IssuedCardDetails } from '../types/veyora';
import { apiRequest, GATEWAY_ROUTES } from './api';
import { API_CONFIG } from './config';
import { CARD_CATALOG, mockGetApprovalDecision, mockGetIssuedCard } from './mockAdapter';

interface BackendApprovalResponse {
  reference: string;
  customerName: string;
  score: number;
  approved: boolean;
  status: string;
  cardCategory: string | null;
  creditLimitUsd: number | null;
  message: string;
  nextSteps: string[];
  decidedAt: string;
}

interface BackendVirtualCardResponse {
  id: number;
  cardUid: string;
  applicationReference: string;
  cardHolderName: string;
  cardTier: string;
  maskedCardNumber: string;
  last4: string;
  expiryDate: string;
  creditLimit: number;
  status: string;
  pinSetupComplete: boolean;
}

function mapTier(raw: string | null | undefined): CardTier | null {
  if (!raw) return null;
  const upper = raw.toUpperCase();
  if (upper === 'PLATINUM') return 'Platinum';
  if (upper === 'GOLD') return 'Gold';
  if (upper === 'VISA') return 'Visa';
  return null;
}

function normalizeScore(score: number): 500 | 300 | 150 | 50 {
  if (score >= 500) return 500;
  if (score >= 300) return 300;
  if (score >= 150) return 150;
  return 50;
}

function mapStatus(raw: string): ApplicationStatus {
  if (raw === 'DOCUMENTS_REQUIRED') return 'ADDITIONAL_DOCUMENTS_REQUIRED';
  if (raw === 'UNDER_REVIEW') return 'UNDER_ASSESSMENT';
  if (raw === 'APPROVED') return 'APPROVED';
  if (raw === 'ACTIVE') return 'ACTIVE';
  return 'SUBMITTED';
}

export function mapIssuedCard(res: BackendVirtualCardResponse): IssuedCardDetails {
  return {
    cardId: res.cardUid,
    reference: res.applicationReference,
    cardholderName: res.cardHolderName,
    category: mapTier(res.cardTier) || 'Visa',
    maskedCardNumber: res.maskedCardNumber,
    last4: res.last4,
    expiry: res.expiryDate,
    creditLimitUsd: Number(res.creditLimit),
    activationStatus: res.status === 'ACTIVE' ? 'ACTIVE' : 'PENDING_PIN_SETUP',
    pinSetupComplete: res.pinSetupComplete,
    source: 'api',
  };
}

/** Returns the static card showcase catalog (safe for UI presentation). */
export function getCardCatalog(): CardCatalogItem[] {
  return CARD_CATALOG;
}

export async function getApprovalDecision(reference: string): Promise<ApprovalDecision> {
  if (API_CONFIG.useMockApi) {
    return mockGetApprovalDecision(reference);
  }
  const res = await apiRequest<BackendApprovalResponse>(GATEWAY_ROUTES.approvalDecision(reference));
  return {
    reference: res.reference,
    customerName: res.customerName,
    score: normalizeScore(res.score),
    approved: res.approved,
    status: mapStatus(res.status),
    cardCategory: mapTier(res.cardCategory),
    creditLimitUsd: res.creditLimitUsd != null ? Number(res.creditLimitUsd) : null,
    message: res.message,
    nextSteps: res.nextSteps || [],
    decidedAt: res.decidedAt,
    source: 'api',
  };
}

export async function getIssuedCard(reference: string): Promise<IssuedCardDetails | null> {
  if (API_CONFIG.useMockApi) {
    return mockGetIssuedCard(reference);
  }
  const res = await apiRequest<BackendVirtualCardResponse | undefined>(GATEWAY_ROUTES.issuedCard(reference));
  return res ? mapIssuedCard(res) : null;
}

export async function fetchBackendCardCatalog(): Promise<unknown[]> {
  const res = await apiRequest<{ content: unknown[] }>(GATEWAY_ROUTES.cards);
  return res.content || [];
}
