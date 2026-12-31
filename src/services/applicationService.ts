import type { ApplicationFormData, ApplicationRecord } from '../types/veyora';
import { apiRequest, GATEWAY_ROUTES } from './api';
import { API_CONFIG } from './config';
import {
  mockGetApplicationHistory,
  mockGetApplicationStatus,
  mockSubmitApplication,
} from './mockAdapter';

export async function submitApplication(form: ApplicationFormData): Promise<ApplicationRecord> {
  if (API_CONFIG.useMockApi) {
    return mockSubmitApplication(form);
  }
  return apiRequest<ApplicationRecord>(GATEWAY_ROUTES.submitApplication, {
    method: 'POST',
    body: JSON.stringify({
      personal: form.personal,
      employment: {
        ...form.employment,
        annualSalaryUsd: Number(form.employment.annualSalaryUsd),
        existingCreditCardCount: Number(form.employment.existingCreditCardCount),
      },
      identity: form.identity,
      confirmed: form.confirmed,
    }),
  });
}

export async function getApplicationStatus(reference: string): Promise<ApplicationRecord> {
  if (API_CONFIG.useMockApi) {
    return mockGetApplicationStatus(reference);
  }
  return apiRequest<ApplicationRecord>(GATEWAY_ROUTES.applicationStatus(reference));
}

export async function getApplicationHistory(): Promise<ApplicationRecord[]> {
  if (API_CONFIG.useMockApi) {
    return mockGetApplicationHistory();
  }
  return apiRequest<ApplicationRecord[]>(GATEWAY_ROUTES.applicationHistory);
}
