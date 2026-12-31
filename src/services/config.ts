/**
 * Runtime API configuration sourced from Vite environment variables.
 *
 * - VITE_API_BASE_URL: Base URL of the Java API Gateway (never individual microservices).
 * - VITE_USE_MOCK_API: Set to "false" when connecting to the live backend.
 *   When mock mode is disabled, requests NEVER silently fall back to mock data.
 */
export const API_CONFIG = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, ''),
  useMockApi: import.meta.env.VITE_USE_MOCK_API !== 'false',
  requestTimeoutMs: 12000,
} as const;
