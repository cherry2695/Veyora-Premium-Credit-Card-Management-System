import { API_CONFIG } from './config';

/**
 * Placeholder API Gateway contract paths.
 * Confirm exact path prefixes and HTTP methods with the Java backend team
 * before disabling mock mode (VITE_USE_MOCK_API=false).
 */
export const GATEWAY_ROUTES = {
  submitApplication: '/applications',
  applicationStatus: (reference: string) => `/applications/${encodeURIComponent(reference)}/status`,
  applicationHistory: '/applications',
  creditAssessment: (reference: string) => `/credit-rating/${encodeURIComponent(reference)}`,
  approvalDecision: (reference: string) => `/approvals/${encodeURIComponent(reference)}`,
  issuedCard: (reference: string) => `/cards/${encodeURIComponent(reference)}`,
  validateFirstTimePin: '/auth/pin/validate',
  setupPin: '/auth/pin/setup',
  login: '/auth/login',
  logout: '/auth/logout',
  dashboardOverview: '/dashboard/overview',
  profile: '/customers/profile',
} as const;

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status = 0, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

let inMemoryAuthToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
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

  if (inMemoryAuthToken) {
    headers.Authorization = `Bearer ${inMemoryAuthToken}`;
  }

  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      let message = `Request failed with status ${response.status}.`;
      try {
        const body = (await response.json()) as { message?: string; error?: string };
        message = body.message || body.error || message;
      } catch {
        // Ignore JSON parsing failure on non-JSON error responses
      }
      throw new ApiError(message, response.status, 'HTTP_ERROR');
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('The API Gateway request timed out. Please try again.', 408, 'TIMEOUT');
    }
    throw new ApiError(
      'Unable to reach the VEYORA API Gateway. Verify the backend is running or enable mock mode for frontend testing.',
      0,
      'NETWORK_ERROR'
    );
  } finally {
    clearTimeout(timeout);
  }
}
