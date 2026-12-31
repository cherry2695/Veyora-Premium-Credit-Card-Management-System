import type { AuthSession, LoginPayload, PinSetupPayload, PinSetupResult } from '../types/veyora';
import { apiRequest, GATEWAY_ROUTES, getAuthToken, setAuthToken } from './api';
import { API_CONFIG } from './config';
import {
  getMockSession,
  mockLogin,
  mockLogout,
  mockSetupPin,
  mockValidateFirstTimePin,
} from './mockAdapter';

export interface RegisterUserPayload {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  dateOfBirth: string;
  address: string;
}

interface BackendAuthResponse {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
  authenticated: boolean;
  user: {
    id: number;
    fullName: string;
    email: string;
    role: string;
    roles: string[];
  };
}

function mapAuthSession(res: BackendAuthResponse): AuthSession {
  return {
    authenticated: res.authenticated,
    expiresAt: res.expiresAt,
    user: {
      id: String(res.user.id),
      fullName: res.user.fullName,
      email: res.user.email,
      role: 'CUSTOMER',
      source: 'api',
    },
  };
}

export async function registerCustomer(payload: RegisterUserPayload): Promise<AuthSession> {
  const res = await apiRequest<BackendAuthResponse>(GATEWAY_ROUTES.register, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (res.accessToken) {
    setAuthToken(res.accessToken);
  }
  return mapAuthSession(res);
}

export async function validateFirstTimePin(
  payload: Pick<PinSetupPayload, 'cardNumber' | 'firstTimePin' | 'identityDocumentId'>
): Promise<{ valid: boolean; message: string }> {
  if (API_CONFIG.useMockApi) {
    return mockValidateFirstTimePin(payload);
  }
  const res = await apiRequest<{ success: boolean; message: string }>(GATEWAY_ROUTES.validateFirstTimePin, {
    method: 'POST',
    body: JSON.stringify({
      cardNumber: payload.cardNumber.replace(/\D/g, ''),
      firstTimePin: payload.firstTimePin,
      identityDocumentId: payload.identityDocumentId,
    }),
  });
  return { valid: res.success, message: res.message };
}

export async function setupPin(payload: PinSetupPayload): Promise<PinSetupResult> {
  if (API_CONFIG.useMockApi) {
    return mockSetupPin(payload);
  }
  const res = await apiRequest<{ success: boolean; message: string }>(GATEWAY_ROUTES.setupPin, {
    method: 'POST',
    body: JSON.stringify({
      cardNumber: payload.cardNumber.replace(/\D/g, ''),
      firstTimePin: payload.firstTimePin,
      identityDocumentId: payload.identityDocumentId,
      newPin: payload.newPin,
      confirmNewPin: payload.confirmNewPin,
    }),
  });
  return {
    success: res.success,
    message: res.message,
    activationStatus: res.success ? 'ACTIVE' : undefined,
  };
}

export async function loginCustomer(payload: LoginPayload): Promise<AuthSession> {
  if (API_CONFIG.useMockApi) {
    return mockLogin(payload);
  }
  const res = await apiRequest<BackendAuthResponse>(GATEWAY_ROUTES.login, {
    method: 'POST',
    body: JSON.stringify({
      email: payload.identifier.trim(),
      password: payload.password,
      rememberMe: Boolean(payload.rememberMe),
    }),
  });
  if (res.accessToken) {
    setAuthToken(res.accessToken);
  }
  return mapAuthSession(res);
}

export async function logoutCustomer(): Promise<void> {
  if (API_CONFIG.useMockApi) {
    return mockLogout();
  }
  try {
    if (getAuthToken()) {
      await apiRequest<void>(GATEWAY_ROUTES.logout, { method: 'POST' });
    }
  } finally {
    setAuthToken(null);
  }
}

export async function requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
  return apiRequest<{ success: boolean; message: string }>(GATEWAY_ROUTES.forgotPassword, {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
  return apiRequest<{ success: boolean; message: string }>(GATEWAY_ROUTES.resetPassword, {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  });
}

export function getActiveSession(): AuthSession | null {
  if (API_CONFIG.useMockApi) {
    return getMockSession();
  }
  return null;
}
