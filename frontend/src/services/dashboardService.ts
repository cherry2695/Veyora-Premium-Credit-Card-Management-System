import type { ApplicationStatus, CustomerProfile, DashboardData } from '../types/veyora';
import { apiRequest, GATEWAY_ROUTES } from './api';
import { mapApplicationRecord } from './applicationService';
import { mapIssuedCard } from './cardService';
import { API_CONFIG } from './config';
import { mapAssessment } from './creditService';
import { mockGetDashboardData } from './mockAdapter';

interface BackendDashboardResponse {
  user: {
    id: number;
    fullName: string;
    email: string;
    phoneNumber: string;
    dateOfBirth: string | null;
    address: string | null;
  };
  applicationStatus: string | null;
  applicationReference: string | null;
  virtualCard: Parameters<typeof mapIssuedCard>[0] | null;
  assessment: Parameters<typeof mapAssessment>[0] | null;
  approval: {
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
  } | null;
  applicationHistory: Array<Parameters<typeof mapApplicationRecord>[0]>;
}

function mapStatus(raw: string | null): ApplicationStatus {
  if (raw === 'DOCUMENTS_REQUIRED') return 'ADDITIONAL_DOCUMENTS_REQUIRED';
  if (raw === 'UNDER_REVIEW') return 'UNDER_ASSESSMENT';
  if (raw === 'APPROVED') return 'APPROVED';
  if (raw === 'ACTIVE') return 'ACTIVE';
  return 'SUBMITTED';
}

export async function getDashboardOverview(): Promise<DashboardData> {
  if (API_CONFIG.useMockApi) {
    return mockGetDashboardData();
  }
  const res = await apiRequest<BackendDashboardResponse>(GATEWAY_ROUTES.dashboardOverview);
  const history = (res.applicationHistory || []).map(mapApplicationRecord);
  const latest = history[0] || null;
  const profile: CustomerProfile = {
    fullName: res.user.fullName,
    email: res.user.email,
    mobileNumber: res.user.phoneNumber || latest?.mobileNumber || '',
    dateOfBirth: res.user.dateOfBirth || latest?.dateOfBirth || '',
    residentialAddress: res.user.address || latest?.residentialAddress || '',
    employmentType: latest?.employmentType || 'salaried',
    employerName: latest?.employerName || '—',
    annualSalaryUsd: latest?.annualSalaryUsd || 0,
    existingCreditCardCount: latest?.existingCreditCardCount || 0,
    documentType: latest?.documentType || 'passport',
    documentNumberMasked: latest?.documentNumberMasked || '••••',
    source: 'api',
  };

  return {
    customerName: res.user.fullName,
    applicationStatus: mapStatus(res.applicationStatus),
    applicationReference: res.applicationReference,
    card: res.virtualCard ? mapIssuedCard(res.virtualCard) : null,
    assessment: res.assessment ? mapAssessment(res.assessment) : null,
    approval: res.approval
      ? {
          reference: res.approval.reference,
          customerName: res.approval.customerName,
          score: (res.approval.score >= 500 ? 500 : res.approval.score >= 300 ? 300 : res.approval.score >= 150 ? 150 : 50),
          approved: res.approval.approved,
          status: mapStatus(res.approval.status),
          cardCategory: res.approval.cardCategory
            ? ((res.approval.cardCategory.charAt(0).toUpperCase() + res.approval.cardCategory.slice(1).toLowerCase()) as 'Platinum' | 'Gold' | 'Visa')
            : null,
          creditLimitUsd: res.approval.creditLimitUsd != null ? Number(res.approval.creditLimitUsd) : null,
          message: res.approval.message,
          nextSteps: res.approval.nextSteps || [],
          decidedAt: res.approval.decidedAt,
          source: 'api',
        }
      : null,
    history,
    profile,
    source: 'api',
  };
}

export async function getCustomerProfile(): Promise<CustomerProfile | null> {
  if (API_CONFIG.useMockApi) {
    const data = await mockGetDashboardData();
    return data.profile;
  }
  const overview = await getDashboardOverview();
  return overview.profile;
}
