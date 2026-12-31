import type { AuthSession, LoginPayload, PinSetupPayload, PinSetupResult } from '../types/veyora';
import { apiRequest, GATEWAY_ROUTES, setAuthToken } from './api';
import { API_CONFIG } from './config';
import {
  getMockSession,
  mockLogin,
  mockLogout,
  mockSetupPin,
  mockValidateFirstTimePin,
} from './mockAdapter';

export async function validateFirstTimePin(
  payload: Pick<PinSetupPayload, 'cardNumber' | 'firstTimePin' | 'identityDocumentId'>
): Promise<{ valid: boolean; message: string }> {
  if (API_CONFIG.useMockApi) {
    return mockValidateFirstTimePin(payload);
  }
  return apiRequest<{ valid: boolean; message: string }>(GATEWAY_ROUTES.validateFirstTimePin, {
    method: 'POST',
    body: JSON.stringify({
      cardNumber: payload.cardNumber.replace(/\D/g, ''),
      firstTimePin: payload.firstTimePin,
      identityDocumentId: payload.identityDocumentId,
    }),
  });
}

export async function setupPin(payload: PinSetupPayload): Promise<PinSetupResult> {
  if (API_CONFIG.useMockApi) {
    return mockSetupPin(payload);
  }
  return apiRequest<PinSetupResult>(GATEWAY_ROUTES.setupPin, {
    method: 'POST',
    body: JSON.stringify({
      cardNumber: payload.cardNumber.replace(/\D/g, ''),
      firstTimePin: payload.firstTimePin,
      identityDocumentId: payload.identityDocumentId,
      newPin: payload.newPin,
      confirmNewPin: payload.confirmNewPin,
    }),
  });
}

export async function loginCustomer(payload: LoginPayload): Promise<AuthSession> {
  if (API_CONFIG.useMockApi) {
    return mockLogin(payload);
  }
  const res = await apiRequest<AuthSession & { accessToken?: string }>(GATEWAY_ROUTES.login, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (res.accessToken) {
    setAuthToken(res.accessToken);
  }
  return {
    user: res.user,
    authenticated: res.authenticated,
    expiresAt: res.expiresAt,
  };
}

export async function logoutCustomer(): Promise<void> {
  if (API_CONFIG.useMockApi) {
    return mockLogout();
  }
  try {
    await apiRequest<void>(GATEWAY_ROUTES.logout, { method: 'POST' });
  } finally {
    setAuthToken(null);
  }
}

export function getActiveSession(): AuthSession | null {
  if (API_CONFIG.useMockApi) {
    return getMockSession();
  }
  return null;
}
