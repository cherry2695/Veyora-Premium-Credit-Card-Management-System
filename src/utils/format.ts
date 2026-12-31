import type { ApplicationStatus, EmploymentType, IdentityDocumentType } from '../types/veyora';

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

export function formatDateOnly(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
  }).format(d);
}

export function maskDocumentNumber(docNumber: string): string {
  const trimmed = docNumber.trim();
  if (trimmed.length <= 4) return '••••';
  return `${'•'.repeat(Math.max(4, trimmed.length - 4))}${trimmed.slice(-4)}`;
}

export function formatEmploymentType(type: EmploymentType | ''): string {
  const map: Record<EmploymentType, string> = {
    salaried: 'Salaried Employee',
    self_employed: 'Self-Employed',
    business_owner: 'Business Owner',
    contractor: 'Independent Contractor',
    student: 'Student',
    other: 'Other',
  };
  return type ? map[type] : '—';
}

export function formatDocumentType(type: IdentityDocumentType | ''): string {
  const map: Record<IdentityDocumentType, string> = {
    passport: 'Passport',
    national_id: 'National ID',
    drivers_license: "Driver's License",
    tax_id: 'Tax Identification Number',
  };
  return type ? map[type] : '—';
}

export function formatStatusLabel(status: ApplicationStatus): string {
  const map: Record<ApplicationStatus, string> = {
    SUBMITTED: 'Submitted',
    UNDER_ASSESSMENT: 'Under Assessment',
    APPROVED: 'Approved',
    ADDITIONAL_DOCUMENTS_REQUIRED: 'Additional Documents Required',
    ACTIVE: 'Card Active',
  };
  return map[status];
}
