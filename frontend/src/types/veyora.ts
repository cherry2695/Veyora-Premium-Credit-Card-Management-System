export type EmploymentType =
  | 'salaried'
  | 'self_employed'
  | 'business_owner'
  | 'contractor'
  | 'student'
  | 'other';

export type IdentityDocumentType =
  | 'passport'
  | 'national_id'
  | 'drivers_license'
  | 'tax_id';

export type CardTier = 'Platinum' | 'Gold' | 'Visa';

export type ApplicationStatus =
  | 'SUBMITTED'
  | 'UNDER_ASSESSMENT'
  | 'APPROVED'
  | 'ADDITIONAL_DOCUMENTS_REQUIRED'
  | 'ACTIVE';

/**
 * Configurable mock scenario used ONLY when VITE_USE_MOCK_API is enabled.
 * The backend remains authoritative for score precedence and approval decisions.
 */
export type MockScenarioId = 'auto' | 'score_500' | 'score_300' | 'score_150' | 'score_50';

export interface PersonalInfo {
  fullName: string;
  dateOfBirth: string;
  email: string;
  mobileNumber: string;
  residentialAddress: string;
}

export interface EmploymentInfo {
  employmentType: EmploymentType | '';
  employerName: string;
  annualSalaryUsd: string;
  existingCreditCardCount: string;
}

export interface IdentityInfo {
  documentType: IdentityDocumentType | '';
  documentNumber: string;
}

export interface ApplicationFormData {
  personal: PersonalInfo;
  employment: EmploymentInfo;
  identity: IdentityInfo;
  confirmed: boolean;
}

export interface ApplicationRecord {
  reference: string;
  status: ApplicationStatus;
  submittedAt: string;
  applicantName: string;
  email: string;
  mobileNumber: string;
  dateOfBirth: string;
  residentialAddress: string;
  employmentType: EmploymentType;
  employerName: string;
  annualSalaryUsd: number;
  existingCreditCardCount: number;
  documentType: IdentityDocumentType;
  documentNumberMasked: string;
  source: 'mock' | 'api';
}

export interface CreditAssessmentResult {
  reference: string;
  customerName: string;
  score: 500 | 300 | 150 | 50;
  status: 'COMPLETED' | 'REQUIRES_REVIEW';
  outcome: 'APPROVED' | 'ADDITIONAL_DOCUMENTS_REQUIRED';
  matchedCondition: string;
  explanation: string;
  assessedAt: string;
  precedenceNote: string;
  source: 'mock' | 'api';
}

export interface ApprovalDecision {
  reference: string;
  customerName: string;
  score: 500 | 300 | 150 | 50;
  approved: boolean;
  status: ApplicationStatus;
  cardCategory: CardTier | null;
  creditLimitUsd: number | null;
  message: string;
  nextSteps: string[];
  decidedAt: string;
  source: 'mock' | 'api';
}

export interface IssuedCardDetails {
  cardId: string;
  reference: string;
  cardholderName: string;
  category: CardTier;
  maskedCardNumber: string;
  last4: string;
  expiry: string;
  creditLimitUsd: number;
  activationStatus: 'PENDING_PIN_SETUP' | 'ACTIVE';
  pinSetupComplete: boolean;
  source: 'mock' | 'api';
}

export interface PinSetupPayload {
  cardNumber: string;
  firstTimePin: string;
  identityDocumentId: string;
  newPin: string;
  confirmNewPin: string;
}

export interface PinSetupResult {
  success: boolean;
  message: string;
  cardId?: string;
  activationStatus?: 'ACTIVE';
}

export interface LoginPayload {
  identifier: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: 'CUSTOMER';
  source: 'mock' | 'api';
}

export interface AuthSession {
  user: AuthUser;
  authenticated: boolean;
  /** Token held in memory/session contract; never contains PIN values */
  expiresAt: string;
}

export interface CustomerProfile {
  fullName: string;
  email: string;
  mobileNumber: string;
  dateOfBirth: string;
  residentialAddress: string;
  employmentType: EmploymentType;
  employerName: string;
  annualSalaryUsd: number;
  existingCreditCardCount: number;
  documentType: IdentityDocumentType;
  documentNumberMasked: string;
  source: 'mock' | 'api';
}

export interface DashboardData {
  customerName: string;
  applicationStatus: ApplicationStatus;
  applicationReference: string | null;
  card: IssuedCardDetails | null;
  assessment: CreditAssessmentResult | null;
  approval: ApprovalDecision | null;
  history: ApplicationRecord[];
  profile: CustomerProfile | null;
  source: 'mock' | 'api';
}

export interface CardCatalogItem {
  slug: string;
  name: string;
  shortTitle: string;
  tagline: string;
  description: string;
  artworkKey: 'travel' | 'shopping' | 'cashback' | 'lifestyle' | 'business';
  networkLabel: string;
  tierLabel: string;
  isHackathonWorkflowTier: boolean;
  workflowScore?: 500 | 300 | 150;
  workflowLimitUsd?: number;
  badgeIcon: 'plane' | 'bag' | 'cashback' | 'lifestyle' | 'briefcase';
  badgeClass: string;
  glowColor: string;
  features: string[];
}
