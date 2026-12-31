import type {
  EmploymentInfo,
  IdentityInfo,
  LoginPayload,
  PersonalInfo,
  PinSetupPayload,
} from '../types/veyora';

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s\-().]{7,20}$/;

export function validatePersonalInfo(data: PersonalInfo): FieldErrors<PersonalInfo> {
  const errors: FieldErrors<PersonalInfo> = {};

  if (!data.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  } else if (data.fullName.trim().length < 2) {
    errors.fullName = 'Enter at least 2 characters.';
  }

  if (!data.dateOfBirth) {
    errors.dateOfBirth = 'Date of birth is required.';
  } else {
    const dob = new Date(data.dateOfBirth);
    const today = new Date();
    if (Number.isNaN(dob.getTime())) {
      errors.dateOfBirth = 'Enter a valid date of birth.';
    } else if (dob > today) {
      errors.dateOfBirth = 'Date of birth cannot be in the future.';
    } else {
      let age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age -= 1;
      }
      if (age < 18) {
        errors.dateOfBirth = 'Applicants must be at least 18 years old.';
      } else if (age > 110) {
        errors.dateOfBirth = 'Please verify your date of birth.';
      }
    }
  }

  if (!data.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_RE.test(data.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  const digits = data.mobileNumber.replace(/\D/g, '');
  if (!data.mobileNumber.trim()) {
    errors.mobileNumber = 'Mobile number is required.';
  } else if (!PHONE_RE.test(data.mobileNumber.trim()) || digits.length < 7 || digits.length > 15) {
    errors.mobileNumber = 'Enter a valid mobile number (7–15 digits).';
  }

  if (!data.residentialAddress.trim()) {
    errors.residentialAddress = 'Residential address is required.';
  } else if (data.residentialAddress.trim().length < 8) {
    errors.residentialAddress = 'Enter a complete residential address.';
  }

  return errors;
}

export function validateEmploymentInfo(data: EmploymentInfo): FieldErrors<EmploymentInfo> {
  const errors: FieldErrors<EmploymentInfo> = {};

  if (!data.employmentType) {
    errors.employmentType = 'Select your employment type.';
  }

  if (!data.employerName.trim()) {
    errors.employerName = 'Employer or organisation name is required.';
  } else if (data.employerName.trim().length < 2) {
    errors.employerName = 'Enter at least 2 characters.';
  }

  const salaryRaw = data.annualSalaryUsd.trim();
  const salary = Number(salaryRaw);
  if (!salaryRaw) {
    errors.annualSalaryUsd = 'Annual salary in USD is required.';
  } else if (Number.isNaN(salary) || !Number.isFinite(salary) || salary < 0) {
    errors.annualSalaryUsd = 'Enter a valid non-negative USD amount.';
  } else if (salary > 100_000_000) {
    errors.annualSalaryUsd = 'Please check the entered annual salary.';
  }

  const countRaw = data.existingCreditCardCount.trim();
  const count = Number(countRaw);
  if (countRaw === '') {
    errors.existingCreditCardCount = 'Existing credit card count is required.';
  } else if (!Number.isInteger(count) || count < 0 || count > 25) {
    errors.existingCreditCardCount = 'Enter a whole number between 0 and 25.';
  }

  return errors;
}

export function validateIdentityInfo(data: IdentityInfo): FieldErrors<IdentityInfo> {
  const errors: FieldErrors<IdentityInfo> = {};

  if (!data.documentType) {
    errors.documentType = 'Select an identity document type.';
  }

  const doc = data.documentNumber.trim();
  if (!doc) {
    errors.documentNumber = 'Identity document number is required.';
  } else if (doc.length < 5 || doc.length > 32 || !/^[A-Za-z0-9\-/\s]+$/.test(doc)) {
    errors.documentNumber = 'Enter 5–32 valid alphanumeric characters.';
  }

  return errors;
}

export function formatCardNumberInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

export function validatePinSetup(data: PinSetupPayload): FieldErrors<PinSetupPayload> {
  const errors: FieldErrors<PinSetupPayload> = {};
  const cardDigits = data.cardNumber.replace(/\D/g, '');

  if (!cardDigits) {
    errors.cardNumber = 'Credit card number is required.';
  } else if (cardDigits.length !== 16) {
    errors.cardNumber = 'Enter a valid 16-digit credit card number.';
  }

  if (!data.firstTimePin.trim()) {
    errors.firstTimePin = 'First-time PIN is required.';
  } else if (!/^\d{4,6}$/.test(data.firstTimePin.trim())) {
    errors.firstTimePin = 'First-time PIN must be 4–6 digits.';
  }

  if (!data.identityDocumentId.trim()) {
    errors.identityDocumentId = 'Identity document ID is required.';
  } else if (data.identityDocumentId.trim().length < 5) {
    errors.identityDocumentId = 'Enter the full identity document ID used during application.';
  }

  if (!data.newPin.trim()) {
    errors.newPin = 'New PIN is required.';
  } else if (!/^\d{4}$/.test(data.newPin.trim())) {
    errors.newPin = 'Choose a 4-digit numeric PIN.';
  } else if (data.newPin.trim() === data.firstTimePin.trim()) {
    errors.newPin = 'New PIN must be different from your first-time PIN.';
  } else if (/^(\d)\1{3}$/.test(data.newPin.trim())) {
    errors.newPin = 'Avoid repeating the same digit four times.';
  }

  if (!data.confirmNewPin.trim()) {
    errors.confirmNewPin = 'Confirm your new PIN.';
  } else if (data.confirmNewPin.trim() !== data.newPin.trim()) {
    errors.confirmNewPin = 'New PIN and confirmation do not match.';
  }

  return errors;
}

export function validateLogin(data: LoginPayload): FieldErrors<LoginPayload> {
  const errors: FieldErrors<LoginPayload> = {};
  if (!data.identifier.trim()) {
    errors.identifier = 'Enter your registered email address or identifier.';
  } else if (data.identifier.trim().length < 4) {
    errors.identifier = 'Identifier must be at least 4 characters.';
  }
  if (!data.password) {
    errors.password = 'Enter your password or credential.';
  } else if (data.password.length < 4) {
    errors.password = 'Credential must be at least 4 characters.';
  }
  return errors;
}

export function hasErrors<T extends object>(errors: FieldErrors<T>): boolean {
  return Object.values(errors).some(Boolean);
}
