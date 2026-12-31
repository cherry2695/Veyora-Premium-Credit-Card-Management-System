import type {
  ApplicationFormData,
  ApplicationRecord,
  ApprovalDecision,
  AuthSession,
  CardCatalogItem,
  CardTier,
  CreditAssessmentResult,
  CustomerProfile,
  DashboardData,
  IssuedCardDetails,
  LoginPayload,
  MockScenarioId,
  PinSetupPayload,
  PinSetupResult,
} from '../types/veyora';
import { maskDocumentNumber } from '../utils/format';
import { ApiError } from './api';

/**
 * Isolated in-memory mock adapter for frontend development and hackathon demos.
 *
 * SECURITY NOTE:
 * - PIN values are NEVER stored in localStorage or sessionStorage.
 * - Mock mode is only active when VITE_USE_MOCK_API !== "false".
 * - Backend remains authoritative for credit score precedence and PIN validation.
 */

export const MOCK_SCENARIO_OPTIONS: Array<{
  id: MockScenarioId;
  label: string;
  description: string;
}> = [
  {
    id: 'auto',
    label: 'Auto (Demo Mapping)',
    description: 'Uses form values for frontend testing (salary thresholds + 2+ existing cards).',
  },
  {
    id: 'score_500',
    label: 'Score 500 — Platinum',
    description: 'Forces mock approval for Platinum Card (40,000 USD limit).',
  },
  {
    id: 'score_300',
    label: 'Score 300 — Gold',
    description: 'Forces mock approval for Gold Card (20,000 USD limit).',
  },
  {
    id: 'score_150',
    label: 'Score 150 — Visa',
    description: 'Forces mock approval for Visa Card (10,000 USD limit).',
  },
  {
    id: 'score_50',
    label: 'Score 50 — Docs Required',
    description: 'Forces Additional Documents Required outcome (no card issued).',
  },
];

export const CARD_CATALOG: CardCatalogItem[] = [
  {
    slug: 'platinum',
    name: 'VEYORA Platinum',
    shortTitle: 'Platinum',
    tagline: 'Peak Flexibility & Limit',
    description:
      'Designed for high-capacity spending with the flagship 40,000 USD limit through the hackathon approval workflow.',
    artworkKey: 'travel',
    networkLabel: 'VISA',
    tierLabel: 'Platinum • 40,000 USD',
    isHackathonWorkflowTier: true,
    workflowScore: 500,
    workflowLimitUsd: 40000,
    badgeIcon: 'plane',
    badgeClass: 'bg-[#052470]/70 border-white/20',
    glowColor: 'rgba(28, 108, 255, 0.45)',
    features: [
      'Maps to Credit Assessment Score: 500',
      'Approved Credit Limit: 40,000 USD',
      'Instant digital card reveal upon approval',
      'Protected first-time PIN activation flow',
    ],
  },
  {
    slug: 'gold',
    name: 'VEYORA Gold',
    shortTitle: 'Gold',
    tagline: 'Balanced Everyday Power',
    description:
      'Our versatile mid-tier approval card offering a 20,000 USD credit limit for established cardholders.',
    artworkKey: 'business',
    networkLabel: 'VISA',
    tierLabel: 'Gold • 20,000 USD',
    isHackathonWorkflowTier: true,
    workflowScore: 300,
    workflowLimitUsd: 20000,
    badgeIcon: 'briefcase',
    badgeClass: 'bg-[#945a10]/55 border-white/20',
    glowColor: 'rgba(248, 178, 56, 0.36)',
    features: [
      'Maps to Credit Assessment Score: 300',
      'Approved Credit Limit: 20,000 USD',
      'Digital card issued directly after rating',
      'Mandatory first-time PIN setup before login',
    ],
  },
  {
    slug: 'visa',
    name: 'VEYORA Visa',
    shortTitle: 'Visa',
    tagline: 'Accessible Digital Entry',
    description:
      'A streamlined entry approval card featuring a 10,000 USD credit limit for eligible applicants.',
    artworkKey: 'cashback',
    networkLabel: 'VISA',
    tierLabel: 'Visa • 10,000 USD',
    isHackathonWorkflowTier: true,
    workflowScore: 150,
    workflowLimitUsd: 10000,
    badgeIcon: 'cashback',
    badgeClass: 'bg-[#014f3b]/60 border-white/20',
    glowColor: 'rgba(18, 206, 148, 0.36)',
    features: [
      'Maps to Credit Assessment Score: 150',
      'Approved Credit Limit: 10,000 USD',
      'Transparent digital onboarding journey',
      'Masked card presentation in dashboard',
    ],
  },
  {
    slug: 'lifestyle',
    name: 'Lifestyle Card',
    shortTitle: 'Lifestyle',
    tagline: 'Live More, Do More',
    description:
      'Illustrative showcase card representing future VEYORA dining, entertainment, and lifestyle experiences.',
    artworkKey: 'lifestyle',
    networkLabel: 'VISA',
    tierLabel: 'Illustrative Preview',
    isHackathonWorkflowTier: false,
    badgeIcon: 'lifestyle',
    badgeClass: 'bg-[#451da8]/60 border-white/18',
    glowColor: 'rgba(130, 62, 255, 0.36)',
    features: [
      'Marketing showcase concept only',
      'Not directly issued in hackathon approval flow',
      'Applications follow backend score mapping',
      'Eligible tiers: Platinum, Gold, or Visa',
    ],
  },
  {
    slug: 'business',
    name: 'Business Card',
    shortTitle: 'Business',
    tagline: 'Power Your Growth',
    description:
      'Illustrative showcase card representing future VEYORA commercial and small-business card concepts.',
    artworkKey: 'shopping',
    networkLabel: 'VISA',
    tierLabel: 'Illustrative Preview',
    isHackathonWorkflowTier: false,
    badgeIcon: 'bag',
    badgeClass: 'bg-[#a82430]/50 border-white/18',
    glowColor: 'rgba(255, 92, 96, 0.36)',
    features: [
      'Marketing showcase concept only',
      'Not directly issued in hackathon approval flow',
      'Applications follow backend score mapping',
      'Eligible tiers: Platinum, Gold, or Visa',
    ],
  },
];

// Ephemeral in-memory store (cleared on full page refresh; never writes PINs to Web Storage)
let activeScenario: MockScenarioId = 'auto';
const applications = new Map<string, ApplicationRecord>();
const assessments = new Map<string, CreditAssessmentResult>();
const approvals = new Map<string, ApprovalDecision>();
const issuedCards = new Map<string, IssuedCardDetails>();
let latestReference: string | null = null;
let currentSession: AuthSession | null = null;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function generateReference(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `VEY-${new Date().getFullYear()}-${num}`;
}

function generateCardNumber(tier: CardTier): string {
  const prefix = tier === 'Platinum' ? '4532' : tier === 'Gold' ? '4916' : '4024';
  const randBlock = () => Math.floor(1000 + Math.random() * 9000).toString();
  return `${prefix} ${randBlock()} ${randBlock()} ${randBlock()}`;
}

function maskCardNumber(formatted: string): string {
  const digits = formatted.replace(/\D/g, '');
  const last4 = digits.slice(-4);
  return `•••• •••• •••• ${last4}`;
}

/**
 * Evaluates a mock score ONLY for frontend demo testing.
 * The real Java Credit Rating Service is authoritative when multiple conditions apply.
 */
function resolveMockScore(app: ApplicationRecord): {
  score: 500 | 300 | 150 | 50;
  matchedCondition: string;
  explanation: string;
} {
  if (activeScenario === 'score_500') {
    return {
      score: 500,
      matchedCondition: 'Demo scenario: Annual salary greater than 200,000 USD',
      explanation: 'Mock scenario returned a credit assessment score of 500, qualifying for the Platinum Card.',
    };
  }
  if (activeScenario === 'score_300') {
    return {
      score: 300,
      matchedCondition: 'Demo scenario: Existing credit cards (2 or more)',
      explanation: 'Mock scenario returned a credit assessment score of 300, qualifying for the Gold Card.',
    };
  }
  if (activeScenario === 'score_150') {
    return {
      score: 150,
      matchedCondition: 'Demo scenario: Annual salary between 50,000 and 200,000 USD',
      explanation: 'Mock scenario returned a credit assessment score of 150, qualifying for the Visa Card.',
    };
  }
  if (activeScenario === 'score_50') {
    return {
      score: 50,
      matchedCondition: 'Demo scenario: Annual salary below 50,000 USD',
      explanation:
        'Mock scenario returned a score of 50. Additional documentation is required before further consideration.',
    };
  }

  // "auto" frontend testing heuristic — clearly marked non-authoritative demo logic
  if (app.existingCreditCardCount >= 2) {
    return {
      score: 300,
      matchedCondition: 'Existing credit cards: 2 or more (demo auto-mode)',
      explanation:
        'In frontend demo auto-mode, 2 or more existing cards mapped to score 300. Final precedence is determined by the Java backend.',
    };
  }
  if (app.annualSalaryUsd > 200000) {
    return {
      score: 500,
      matchedCondition: 'Annual salary greater than 200,000 USD',
      explanation:
        'Your reported annual salary exceeded 200,000 USD in this demo evaluation, returning score 500.',
    };
  }
  if (app.annualSalaryUsd >= 50000) {
    return {
      score: 150,
      matchedCondition: 'Annual salary between 50,000 and 200,000 USD',
      explanation:
        'Your reported annual salary fell within 50,000–200,000 USD in this demo evaluation, returning score 150.',
    };
  }
  return {
    score: 50,
    matchedCondition: 'Annual salary below 50,000 USD',
    explanation:
      'Your reported annual salary was below 50,000 USD in this demo evaluation, returning score 50.',
  };
}

function mapApprovalFromScore(score: 500 | 300 | 150 | 50): {
  approved: boolean;
  cardCategory: CardTier | null;
  creditLimitUsd: number | null;
} {
  if (score === 500) return { approved: true, cardCategory: 'Platinum', creditLimitUsd: 40000 };
  if (score === 300) return { approved: true, cardCategory: 'Gold', creditLimitUsd: 20000 };
  if (score === 150) return { approved: true, cardCategory: 'Visa', creditLimitUsd: 10000 };
  return { approved: false, cardCategory: null, creditLimitUsd: null };
}

export function setMockScenario(scenario: MockScenarioId): void {
  activeScenario = scenario;
}

export function getMockScenario(): MockScenarioId {
  return activeScenario;
}

export function getLatestMockReference(): string | null {
  return latestReference;
}

export function getDemoSeedReference(): string {
  // Ensures dashboard/PIN testing works immediately even before filling out /apply
  if (latestReference && applications.has(latestReference)) return latestReference;
  const ref = 'VEY-2026-840219';
  const app: ApplicationRecord = {
    reference: ref,
    status: 'APPROVED',
    submittedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    applicantName: 'Aarav Mehta',
    email: 'aarav.mehta@demo.veyora.local',
    mobileNumber: '+1 555 204 8810',
    dateOfBirth: '1993-05-14',
    residentialAddress: '420 Market Street, Suite 1200, San Francisco, CA',
    employmentType: 'salaried',
    employerName: 'Northstar Systems Inc.',
    annualSalaryUsd: 245000,
    existingCreditCardCount: 1,
    documentType: 'passport',
    documentNumberMasked: '••••4821',
    source: 'mock',
  };
  applications.set(ref, app);
  const assessment: CreditAssessmentResult = {
    reference: ref,
    customerName: app.applicantName,
    score: 500,
    status: 'COMPLETED',
    outcome: 'APPROVED',
    matchedCondition: 'Demo seed: Annual salary greater than 200,000 USD',
    explanation: 'Mock demo assessment seeded for exploring the dashboard without submitting a form first.',
    assessedAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    precedenceNote: 'Score precedence when multiple rules match is strictly authoritative on the backend.',
    source: 'mock',
  };
  assessments.set(ref, assessment);
  const approval: ApprovalDecision = {
    reference: ref,
    customerName: app.applicantName,
    score: 500,
    approved: true,
    status: 'APPROVED',
    cardCategory: 'Platinum',
    creditLimitUsd: 40000,
    message: 'Your mock VEYORA Platinum Card has been approved with a 40,000 USD limit.',
    nextSteps: [
      'Complete first-time login and PIN setup.',
      'Sign in to review your masked card and credit assessment.',
    ],
    decidedAt: new Date(Date.now() - 1000 * 60 * 39).toISOString(),
    source: 'mock',
  };
  approvals.set(ref, approval);
  const cardNum = '4532 8821 4409 7318';
  issuedCards.set(ref, {
    cardId: 'CARD-PLAT-7318',
    reference: ref,
    cardholderName: app.applicantName,
    category: 'Platinum',
    maskedCardNumber: maskCardNumber(cardNum),
    last4: '7318',
    expiry: '12/30',
    creditLimitUsd: 40000,
    activationStatus: 'ACTIVE',
    pinSetupComplete: true,
    source: 'mock',
  });
  latestReference = ref;
  return ref;
}

export async function mockSubmitApplication(form: ApplicationFormData): Promise<ApplicationRecord> {
  await delay(650);
  const reference = generateReference();
  const record: ApplicationRecord = {
    reference,
    status: 'SUBMITTED',
    submittedAt: new Date().toISOString(),
    applicantName: form.personal.fullName.trim(),
    email: form.personal.email.trim(),
    mobileNumber: form.personal.mobileNumber.trim(),
    dateOfBirth: form.personal.dateOfBirth,
    residentialAddress: form.personal.residentialAddress.trim(),
    employmentType: form.employment.employmentType || 'salaried',
    employerName: form.employment.employerName.trim(),
    annualSalaryUsd: Number(form.employment.annualSalaryUsd),
    existingCreditCardCount: Number(form.employment.existingCreditCardCount),
    documentType: form.identity.documentType || 'passport',
    documentNumberMasked: maskDocumentNumber(form.identity.documentNumber),
    source: 'mock',
  };

  applications.set(reference, record);
  latestReference = reference;

  // Prepare linked assessment & approval records right away inside mock store
  const scoreRes = resolveMockScore(record);
  const outcome = scoreRes.score === 50 ? 'ADDITIONAL_DOCUMENTS_REQUIRED' : 'APPROVED';
  assessments.set(reference, {
    reference,
    customerName: record.applicantName,
    score: scoreRes.score,
    status: scoreRes.score === 50 ? 'REQUIRES_REVIEW' : 'COMPLETED',
    outcome,
    matchedCondition: scoreRes.matchedCondition,
    explanation: scoreRes.explanation,
    assessedAt: new Date().toISOString(),
    precedenceNote:
      'The problem statement does not define precedence when multiple rules match; the backend Credit Rating Service is authoritative.',
    source: 'mock',
  });

  const mapped = mapApprovalFromScore(scoreRes.score);
  const finalStatus = mapped.approved ? 'APPROVED' : 'ADDITIONAL_DOCUMENTS_REQUIRED';
  record.status = finalStatus;
  approvals.set(reference, {
    reference,
    customerName: record.applicantName,
    score: scoreRes.score,
    approved: mapped.approved,
    status: finalStatus,
    cardCategory: mapped.cardCategory,
    creditLimitUsd: mapped.creditLimitUsd,
    message: mapped.approved
      ? `Congratulations! Your VEYORA ${mapped.cardCategory} Card is approved with a ${mapped.creditLimitUsd?.toLocaleString('en-US')} USD credit limit.`
      : 'Your application requires additional documentation before a credit card decision can be made.',
    nextSteps: mapped.approved
      ? [
          'Use the First-Time Login & PIN Setup workflow to activate your card.',
          'Sign in to your VEYORA Dashboard to view your masked card and assessment details.',
        ]
      : [
          'Keep your application reference for future status inquiries.',
          'The additional-document review workflow is outside the scope of this hackathon build.',
        ],
    decidedAt: new Date().toISOString(),
    source: 'mock',
  });

  if (mapped.approved && mapped.cardCategory && mapped.creditLimitUsd) {
    const generated = generateCardNumber(mapped.cardCategory);
    const last4 = generated.slice(-4);
    issuedCards.set(reference, {
      cardId: `CARD-${mapped.cardCategory.toUpperCase()}-${last4}`,
      reference,
      cardholderName: record.applicantName,
      category: mapped.cardCategory,
      maskedCardNumber: maskCardNumber(generated),
      last4,
      expiry: `12/${String(new Date().getFullYear() + 4).slice(-2)}`,
      creditLimitUsd: mapped.creditLimitUsd,
      activationStatus: 'PENDING_PIN_SETUP',
      pinSetupComplete: false,
      source: 'mock',
    });
  }

  return { ...record };
}

export async function mockGetApplicationStatus(reference: string): Promise<ApplicationRecord> {
  await delay(320);
  const found = applications.get(reference) || (reference === 'latest' && latestReference ? applications.get(latestReference) : undefined);
  if (!found) {
    throw new ApiError(`No mock application found for reference ${reference}.`, 404, 'NOT_FOUND');
  }
  return { ...found };
}

export async function mockGetApplicationHistory(): Promise<ApplicationRecord[]> {
  await delay(280);
  if (applications.size === 0) getDemoSeedReference();
  return Array.from(applications.values()).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export async function mockGetCreditAssessment(reference?: string): Promise<CreditAssessmentResult> {
  await delay(420);
  const ref = reference || latestReference || getDemoSeedReference();
  const found = assessments.get(ref);
  if (!found) {
    throw new ApiError(`No mock credit assessment found for reference ${ref}.`, 404, 'NOT_FOUND');
  }
  return { ...found };
}

export async function mockGetApprovalDecision(reference?: string): Promise<ApprovalDecision> {
  await delay(380);
  const ref = reference || latestReference || getDemoSeedReference();
  const found = approvals.get(ref);
  if (!found) {
    throw new ApiError(`No mock approval decision found for reference ${ref}.`, 404, 'NOT_FOUND');
  }
  return { ...found };
}

export async function mockGetIssuedCard(reference?: string): Promise<IssuedCardDetails | null> {
  await delay(300);
  const ref = reference || latestReference;
  if (!ref) return null;
  const found = issuedCards.get(ref);
  return found ? { ...found } : null;
}

export async function mockValidateFirstTimePin(
  payload: Pick<PinSetupPayload, 'cardNumber' | 'firstTimePin' | 'identityDocumentId'>
): Promise<{ valid: boolean; message: string }> {
  await delay(420);
  const cardDigits = payload.cardNumber.replace(/\D/g, '');
  if (cardDigits.length !== 16) {
    throw new ApiError('Enter a valid 16-digit card number.', 400, 'INVALID_CARD');
  }
  if (!/^\d{4,6}$/.test(payload.firstTimePin.trim())) {
    throw new ApiError('First-time PIN format is invalid.', 400, 'INVALID_TEMP_PIN');
  }
  if (payload.identityDocumentId.trim().length < 5) {
    throw new ApiError('Identity document ID could not be validated.', 400, 'INVALID_DOCUMENT');
  }
  return { valid: true, message: 'Mock credentials format accepted.' };
}

export async function mockSetupPin(payload: PinSetupPayload): Promise<PinSetupResult> {
  await delay(700);
  await mockValidateFirstTimePin(payload);
  // Deliberately never persist payload.firstTimePin / newPin / confirmNewPin anywhere.
  const ref = latestReference || getDemoSeedReference();
  const card = issuedCards.get(ref);
  if (card) {
    card.activationStatus = 'ACTIVE';
    card.pinSetupComplete = true;
    const app = applications.get(ref);
    if (app) app.status = 'ACTIVE';
  }
  return {
    success: true,
    message: 'Your card is ready.',
    cardId: card?.cardId,
    activationStatus: 'ACTIVE',
  };
}

export async function mockLogin(payload: LoginPayload): Promise<AuthSession> {
  await delay(600);
  const ref = latestReference || getDemoSeedReference();
  const app = applications.get(ref);
  const identifier = payload.identifier.trim();
  const session: AuthSession = {
    authenticated: true,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60).toISOString(),
    user: {
      id: `CUST-${ref.slice(-6)}`,
      fullName: app?.applicantName || 'Aarav Mehta',
      email: identifier.includes('@') ? identifier : app?.email || 'demo@veyora.local',
      role: 'CUSTOMER',
      source: 'mock',
    },
  };
  currentSession = session;
  return session;
}

export async function mockLogout(): Promise<void> {
  await delay(180);
  currentSession = null;
}

export function getMockSession(): AuthSession | null {
  return currentSession;
}

export async function mockGetDashboardData(): Promise<DashboardData> {
  await delay(360);
  const ref = latestReference || getDemoSeedReference();
  const app = applications.get(ref) || null;
  const assessment = assessments.get(ref) || null;
  const approval = approvals.get(ref) || null;
  const card = issuedCards.get(ref) || null;
  const profile: CustomerProfile | null = app
    ? {
        fullName: app.applicantName,
        email: app.email,
        mobileNumber: app.mobileNumber,
        dateOfBirth: app.dateOfBirth,
        residentialAddress: app.residentialAddress,
        employmentType: app.employmentType,
        employerName: app.employerName,
        annualSalaryUsd: app.annualSalaryUsd,
        existingCreditCardCount: app.existingCreditCardCount,
        documentType: app.documentType,
        documentNumberMasked: app.documentNumberMasked,
        source: 'mock',
      }
    : null;

  return {
    customerName: app?.applicantName || currentSession?.user.fullName || 'Customer',
    applicationStatus: app?.status || 'SUBMITTED',
    applicationReference: ref,
    card: card ? { ...card } : null,
    assessment: assessment ? { ...assessment } : null,
    approval: approval ? { ...approval } : null,
    history: Array.from(applications.values()).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
    profile,
    source: 'mock',
  };
}
