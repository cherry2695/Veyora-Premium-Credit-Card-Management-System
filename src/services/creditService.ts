import type { CreditAssessmentResult } from '../types/veyora';
import { apiRequest, GATEWAY_ROUTES } from './api';
import { API_CONFIG } from './config';
import { mockGetCreditAssessment } from './mockAdapter';

export async function getCreditAssessment(reference: string): Promise<CreditAssessmentResult> {
  if (API_CONFIG.useMockApi) {
    return mockGetCreditAssessment(reference);
  }
  return apiRequest<CreditAssessmentResult>(GATEWAY_ROUTES.creditAssessment(reference));
}
