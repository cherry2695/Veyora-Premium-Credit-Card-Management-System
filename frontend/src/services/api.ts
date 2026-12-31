import { API_CONFIG } from './config';

/**
 * VEYLORA REST API v1 routes served by the Spring Boot backend.
 */
export const GATEWAY_ROUTES = {
  // Auth
  register: '/auth/register',
  login: '/auth/login',
  logout: '/auth/logout',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  changePassword: '/auth/change-password',
  validateFirstTimePin: '/auth/pin/validate',
  setupPin: '/auth/pin/setup',

  // User
  profile: '/users/me',

  // Cards Catalog
  cards: '/cards',
  cardById: (id: number) => `/cards/${id}`,
  cardsByCategory: (category: string) => `/cards/category/${encodeURIComponent(category)}`,

  // Applications
  submitApplication: '/applications',
  applicationHistory: '/applications',
  applicationById: (id: number) => `/applications/${id}`,
  applicationByReference: (reference: string) => `/applications/reference/${encodeURIComponent(reference)}`,
  applicationStatus: (id: number) => `/applications/${id}/status`,
  cancelApplication: (id: number) => `/applications/${id}/cancel`,
  approvalDecision: (reference: string) => `/applications/reference/${encodeURIComponent(reference)}/approval`,

  // Eligibility
  eligibilityCheck: '/eligibility/check',
  eligibilityHistory: '/eligibility/history',
  creditAssessment: (reference: string) => `/eligibility/assessment/${encodeURIComponent(reference)}`,
  eligibilityRules: '/eligibility/rules',
  approvalTiers: '/eligibility/tiers',

  // Virtual Cards
  virtualCards: '/virtual-cards',
  issuedCard: (reference: string) => `/virtual-cards/reference/${encodeURIComponent(reference)}`,
  activateVirtualCard: (id: number) => `/virtual-cards/${id}/activate`,
  blockVirtualCard: (id: number) => `/virtual-cards/${id}/block`,
  unblockVirtualCard: (id: number) => `/virtual-cards/${id}/unblock`,

  // Transactions
  transactions: '/transactions',
  transactionSummary: '/transactions/summary',
  transactionById: (id: number) => `/transactions/${id}`,

  // Rewards
  rewards: '/rewards',
  rewardsHistory: '/rewards/history',
  rewardsRedeem: '/rewards/redeem',

  // Notifications
  notifications: '/notifications',
  notificationsUnread: '/notifications/unread',
  markNotificationRead: (id: number) => `/notifications/${id}/read`,
  markAllNotificationsRead: '/notifications/read-all',

  // Dashboard
  dashboardOverview: '/dashboard',
} as const;

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: Record<string, string>;

  constructor(message: string, status = 0, code = 'API_ERROR', fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

const TOKEN_STORAGE_KEY = 'veylora_auth_token';
let inMemoryAuthToken: string | null = null;

function readStoredToken(): string | null {
  if (inMemoryAuthToken) return inMemoryAuthToken;
  try {
    const token = sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      inMemoryAuthToken = token;
    }
    return token;
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage unavailability
  }
}

export function getAuthToken(): string | null {
  return readStoredToken();
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_CONFIG.requestTimeoutMs);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  const token = readStoredToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 401 && path !== GATEWAY_ROUTES.login) {
        setAuthToken(null);
      }
      let message = `Request failed with status ${response.status}.`;
      let code = 'HTTP_ERROR';
      let fieldErrors: Record<string, string> | undefined;
      try {
        const body = (await response.json()) as {
          message?: string;
          error?: string;
          code?: string;
          fieldErrors?: Record<string, string>;
        };
        message = body.message || body.error || message;
        code = body.code || code;
        fieldErrors = body.fieldErrors;
        if (fieldErrors && Object.keys(fieldErrors).length > 0) {
          const detail = Object.values(fieldErrors).join(' ');
          message = `${message} ${detail}`.trim();
        }
      } catch {
        // Ignore JSON parsing failure on non-JSON error responses
      }
      throw new ApiError(message, response.status, code, fieldErrors);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const text = await response.text();
    if (!text) {
      return undefined as T;
    }
    return JSON.parse(text) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('The backend request timed out. Please try again.', 408, 'TIMEOUT');
    }
    throw new ApiError(
      'Unable to reach the VEYLORA backend server. Verify it is running at ' + API_CONFIG.baseUrl + '.',
      0,
      'NETWORK_ERROR'
    );
  } finally {
    clearTimeout(timeout);
  }
}
