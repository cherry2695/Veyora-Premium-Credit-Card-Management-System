import type { CreditAssessmentResult } from '../types/veyora';
import { apiRequest, GATEWAY_ROUTES } from './api';
import { API_CONFIG } from './config';
import { mockGetCreditAssessment } from './mockAdapter';

interface BackendAssessmentResponse {
  applicationReference: string;
  customerName: string;
  score: number;
  qualified: boolean;
  outcome: string;
  matchedCondition: string;
  explanation: string;
  precedenceNote: string;
  assessedAt: string;
}

function normalizeScore(score: number): 500 | 300 | 150 | 50 {
  if (score >= 500) return 500;
  if (score >= 300) return 300;
  if (score >= 150) return 150;
  return 50;
}

export function mapAssessment(res: BackendAssessmentResponse): CreditAssessmentResult {
  return {
    reference: res.applicationReference || 'ELIGIBILITY-CHECK',
    customerName: res.customerName,
    score: normalizeScore(res.score),
    status: res.qualified ? 'COMPLETED' : 'REQUIRES_REVIEW',
    outcome: res.qualified ? 'APPROVED' : 'ADDITIONAL_DOCUMENTS_REQUIRED',
    matchedCondition: res.matchedCondition,
    explanation: res.explanation,
    assessedAt: res.assessedAt,
    precedenceNote: res.precedenceNote,
    source: 'api',
  };
}

export async function getCreditAssessment(reference: string): Promise<CreditAssessmentResult> {
  if (API_CONFIG.useMockApi) {
    return mockGetCreditAssessment(reference);
  }
  const res = await apiRequest<BackendAssessmentResponse>(GATEWAY_ROUTES.creditAssessment(reference));
  return mapAssessment(res);
}

export async function checkEligibility(annualIncome: number, existingCreditCardCount: number): Promise<CreditAssessmentResult> {
  const res = await apiRequest<BackendAssessmentResponse>(GATEWAY_ROUTES.eligibilityCheck, {
    method: 'POST',
    body: JSON.stringify({ annualIncome, existingCreditCardCount }),
  });
  return mapAssessment(res);
}
