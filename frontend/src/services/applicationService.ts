import type { ApplicationFormData, ApplicationRecord, ApplicationStatus, EmploymentType, IdentityDocumentType } from '../types/veyora';
import { apiRequest, GATEWAY_ROUTES } from './api';
import { API_CONFIG } from './config';
import {
  mockGetApplicationHistory,
  mockGetApplicationStatus,
  mockSubmitApplication,
} from './mockAdapter';

interface BackendApplicationResponse {
  id: number;
  reference: string;
  referenceNumber: string;
  status: string;
  applicantName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  residentialAddress: string;
  employmentType: string;
  companyName: string;
  annualIncome: number;
  existingCreditCardCount: number;
  documentType: string;
  documentNumberMasked: string;
  createdAt: string;
}

interface PagedResult<T> {
  content: T[];
}

function mapStatus(raw: string): ApplicationStatus {
  if (raw === 'DOCUMENTS_REQUIRED') return 'ADDITIONAL_DOCUMENTS_REQUIRED';
  if (raw === 'UNDER_REVIEW') return 'UNDER_ASSESSMENT';
  if (raw === 'APPROVED') return 'APPROVED';
  if (raw === 'ACTIVE') return 'ACTIVE';
  return 'SUBMITTED';
}

export function mapApplicationRecord(res: BackendApplicationResponse): ApplicationRecord {
  return {
    reference: res.referenceNumber || res.reference,
    status: mapStatus(res.status),
    submittedAt: res.createdAt,
    applicantName: res.applicantName,
    email: res.email,
    mobileNumber: res.phoneNumber,
    dateOfBirth: res.dateOfBirth,
    residentialAddress: res.residentialAddress,
    employmentType: res.employmentType.toLowerCase() as EmploymentType,
    employerName: res.companyName,
    annualSalaryUsd: Number(res.annualIncome),
    existingCreditCardCount: res.existingCreditCardCount,
    documentType: res.documentType.toLowerCase() as IdentityDocumentType,
    documentNumberMasked: res.documentNumberMasked,
    source: 'api',
  };
}

export async function submitApplication(form: ApplicationFormData): Promise<ApplicationRecord> {
  if (API_CONFIG.useMockApi) {
    return mockSubmitApplication(form);
  }
  const annualIncome = Number(form.employment.annualSalaryUsd);
  const res = await apiRequest<BackendApplicationResponse>(GATEWAY_ROUTES.submitApplication, {
    method: 'POST',
    body: JSON.stringify({
      applicantName: form.personal.fullName.trim(),
      email: form.personal.email.trim(),
      phoneNumber: form.personal.mobileNumber.trim(),
      dateOfBirth: form.personal.dateOfBirth,
      residentialAddress: form.personal.residentialAddress.trim(),
      employmentType: form.employment.employmentType,
      companyName: form.employment.employerName.trim(),
      annualIncome,
      monthlyIncome: Math.round((annualIncome / 12) * 100) / 100,
      existingCreditCardCount: Number(form.employment.existingCreditCardCount),
      requestedCardCategory: 'LIFESTYLE',
      documentType: form.identity.documentType,
      documentNumber: form.identity.documentNumber.trim(),
    }),
  });
  return mapApplicationRecord(res);
}

export async function getApplicationStatus(reference: string): Promise<ApplicationRecord> {
  if (API_CONFIG.useMockApi) {
    return mockGetApplicationStatus(reference);
  }
  const res = await apiRequest<BackendApplicationResponse>(GATEWAY_ROUTES.applicationByReference(reference));
  return mapApplicationRecord(res);
}

export async function getApplicationHistory(): Promise<ApplicationRecord[]> {
  if (API_CONFIG.useMockApi) {
    return mockGetApplicationHistory();
  }
  const res = await apiRequest<PagedResult<BackendApplicationResponse>>(GATEWAY_ROUTES.applicationHistory);
  return (res.content || []).map(mapApplicationRecord);
}
