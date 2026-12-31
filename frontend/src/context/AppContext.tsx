import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { API_CONFIG } from '../services/config';
import { logoutCustomer } from '../services/authService';
import { getMockScenario, setMockScenario as applyMockScenario } from '../services/mockAdapter';
import type { ApplicationRecord, AuthUser, MockScenarioId } from '../types/veyora';

interface AppContextValue {
  /** True only when VITE_USE_MOCK_API !== "false" */
  isMockMode: boolean;
  /** Currently active reference number (in memory only) */
  activeReference: string | null;
  setActiveReference: (ref: string | null) => void;
  /** Latest submitted application metadata (non-sensitive; no PINs ever stored) */
  latestApplication: ApplicationRecord | null;
  setLatestApplication: (app: ApplicationRecord | null) => void;
  /** Authenticated customer session metadata */
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  logout: () => Promise<void>;
  /** Mock scenario selector (only meaningful when isMockMode === true) */
  mockScenario: MockScenarioId;
  setMockScenario: (scenario: MockScenarioId) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [activeReference, setActiveReference] = useState<string | null>(null);
  const [latestApplication, setLatestApplication] = useState<ApplicationRecord | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mockScenario, setMockScenarioState] = useState<MockScenarioId>(() => getMockScenario());

  const setMockScenario = useCallback((scenario: MockScenarioId) => {
    applyMockScenario(scenario);
    setMockScenarioState(scenario);
  }, []);

  const logout = useCallback(async () => {
    await logoutCustomer();
    setUser(null);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      isMockMode: API_CONFIG.useMockApi,
      activeReference,
      setActiveReference,
      latestApplication,
      setLatestApplication,
      user,
      setUser,
      logout,
      mockScenario,
      setMockScenario,
    }),
    [activeReference, latestApplication, user, logout, mockScenario, setMockScenario]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
