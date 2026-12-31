import type { CustomerProfile, DashboardData } from '../types/veyora';
import { apiRequest, GATEWAY_ROUTES } from './api';
import { API_CONFIG } from './config';
import { mockGetDashboardData } from './mockAdapter';

export async function getDashboardOverview(): Promise<DashboardData> {
  if (API_CONFIG.useMockApi) {
    return mockGetDashboardData();
  }
  return apiRequest<DashboardData>(GATEWAY_ROUTES.dashboardOverview);
}

export async function getCustomerProfile(): Promise<CustomerProfile | null> {
  if (API_CONFIG.useMockApi) {
    const data = await mockGetDashboardData();
    return data.profile;
  }
  return apiRequest<CustomerProfile>(GATEWAY_ROUTES.profile);
}
