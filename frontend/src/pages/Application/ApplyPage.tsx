import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  DemoModeBanner,
  ErrorMessage,
  PrimaryButton,
  SecondaryButton,
  SuccessScreen,
} from '../../components/common';
import {
  ApplicationSummary,
  FormInput,
  FormSelect,
  ProgressIndicator,
} from '../../components/forms/FormControls';
import { PageShell } from '../../components/PageShell';
import { useAppContext } from '../../context/AppContext';
import { submitApplication } from '../../services/applicationService';
import type {
  ApplicationFormData,
  ApplicationRecord,
  EmploymentInfo,
  EmploymentType,
  IdentityDocumentType,
  IdentityInfo,
  PersonalInfo,
} from '../../types/veyora';
import {
  hasErrors,
  validateEmploymentInfo,
  validateIdentityInfo,
  validatePersonalInfo,
  type FieldErrors,
} from '../../utils/validation';

const STEP_LABELS = ['Personal', 'Employment', 'Identity', 'Review'];

const INITIAL_FORM: ApplicationFormData = {
  personal: {
    fullName: '',
    dateOfBirth: '',
    email: '',
    mobileNumber: '',
    residentialAddress: '',
  },
  employment: {
    employmentType: '',
    employerName: '',
    annualSalaryUsd: '',
    existingCreditCardCount: '',
  },
  identity: {
    documentType: '',
    documentNumber: '',
  },
  confirmed: false,
};

export function ApplyPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<ApplicationFormData>(INITIAL_FORM);
  const [personalErrors, setPersonalErrors] = useState<FieldErrors<PersonalInfo>>({});
  const [employmentErrors, setEmploymentErrors] = useState<FieldErrors<EmploymentInfo>>({});
  const [identityErrors, setIdentityErrors] = useState<FieldErrors<IdentityInfo>>({});
  const [confirmError, setConfirmError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<ApplicationRecord | null>(null);

  const navigate = useNavigate();
  const { setActiveReference, setLatestApplication } = useAppContext();

  const updatePersonal = <K extends keyof PersonalInfo>(field: K, value: PersonalInfo[K]) => {
    setForm((prev) => ({ ...prev, personal: { ...prev.personal, [field]: value } }));
    if (personalErrors[field]) setPersonalErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const updateEmployment = <K extends keyof EmploymentInfo>(field: K, value: EmploymentInfo[K]) => {
    setForm((prev) => ({ ...prev, employment: { ...prev.employment, [field]: value } }));
    if (employmentErrors[field]) setEmploymentErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const updateIdentity = <K extends keyof IdentityInfo>(field: K, value: IdentityInfo[K]) => {
    setForm((prev) => ({ ...prev, identity: { ...prev.identity, [field]: value } }));
    if (identityErrors[field]) setIdentityErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleNext = () => {
    setApiError('');
    if (step === 0) {
      const errs = validatePersonalInfo(form.personal);
      setPersonalErrors(errs);
      if (hasErrors(errs)) return;
    } else if (step === 1) {
      const errs = validateEmploymentInfo(form.employment);
      setEmploymentErrors(errs);
      if (hasErrors(errs)) return;
    } else if (step === 2) {
      const errs = validateIdentityInfo(form.identity);
      setIdentityErrors(errs);
      if (hasErrors(errs)) return;
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleBack = () => {
    setApiError('');
    setStep((s) => Math.max(0, s - 1));
  };

  const handleSubmit = async () => {
    setApiError('');
    const pErrs = validatePersonalInfo(form.personal);
    const eErrs = validateEmploymentInfo(form.employment);
    const iErrs = validateIdentityInfo(form.identity);
    setPersonalErrors(pErrs);
    setEmploymentErrors(eErrs);
    setIdentityErrors(iErrs);

    if (hasErrors(pErrs)) {
      setStep(0);
      return;
    }
    if (hasErrors(eErrs)) {
      setStep(1);
      return;
    }
    if (hasErrors(iErrs)) {
      setStep(2);
      return;
    }
    if (!form.confirmed) {
      setConfirmError('Please confirm that the information you entered is accurate.');
      return;
    }

    setConfirmError('');
    setSubmitting(true);
    try {
      const record = await submitApplication(form);
      setActiveReference(record.reference);
      setLatestApplication(record);
      setSubmittedRecord(record);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Unable to submit application. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRecord) {
    return (
      <PageShell maxWidthClass="max-w-[920px]">
        <div className="mb-6">
          <DemoModeBanner compact />
        </div>
        <SuccessScreen
          title="Application Submitted"
          message="Your VEYORA credit card application has been received and queued for credit score assessment. Use your reference below to track your result."
          reference={submittedRecord.reference}
          actions={
            <>
              <PrimaryButton
                size="lg"
                onClick={() =>
                  navigate(`/assessment/${encodeURIComponent(submittedRecord.reference)}`)
                }
              >
                View Credit Assessment
                <ArrowRight className="h-4 w-4" />
              </PrimaryButton>
              <Link to={`/application/status/${encodeURIComponent(submittedRecord.reference)}`}>
                <SecondaryButton size="lg">Submission Status</SecondaryButton>
              </Link>
            </>
          }
        />
      </PageShell>
    );
  }

  return (
    <PageShell maxWidthClass="max-w-[820px]">
      <div className="text-center">
        <h1 className="text-[clamp(28px,3.6vw,42px)] font-extrabold tracking-[-0.03em] text-white">
          Apply for a <span className="veyora-gradient-text">VEYORA Card</span>
        </h1>
        <p className="mx-auto mt-2.5 max-w-lg text-[14.5px] leading-relaxed text-[#a7adbf]">
          Complete the four-step onboarding flow below. Your credit score and eligible card tier are evaluated after submission.
        </p>
      </div>

      <div className="mt-6">
        <DemoModeBanner compact />
      </div>

      <div className="veyora-panel mt-6 rounded-[24px] p-6 sm:p-8 lg:p-9">
        <ProgressIndicator
          steps={STEP_LABELS}
          currentStep={step}
          onStepClick={(idx) => {
            setApiError('');
            setStep(idx);
          }}
        />

        {apiError && (
          <div className="mt-6">
            <ErrorMessage title="Submission failed" message={apiError} />
          </div>
        )}

        <div className="mt-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {step === 0 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-[20px] font-bold text-white">Personal Information</h2>
                    <p className="mt-1 text-[13px] text-[#a7adbf]">
                      Enter your legal name and contact details exactly as shown on your ID document.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <FormInput
                        label="Full Name"
                        required
                        placeholder="e.g., Aarav Mehta"
                        value={form.personal.fullName}
                        onChange={(e) => updatePersonal('fullName', e.target.value)}
                        error={personalErrors.fullName}
                        autoComplete="name"
                      />
                    </div>
                    <FormInput
                      label="Date of Birth"
                      type="date"
                      required
                      value={form.personal.dateOfBirth}
                      onChange={(e) => updatePersonal('dateOfBirth', e.target.value)}
                      error={personalErrors.dateOfBirth}
                      autoComplete="bday"
                    />
                    <FormInput
                      label="Mobile Number"
                      type="tel"
                      required
                      placeholder="+1 555 204 8810"
                      value={form.personal.mobileNumber}
                      onChange={(e) => updatePersonal('mobileNumber', e.target.value)}
                      error={personalErrors.mobileNumber}
                      autoComplete="tel"
                    />
                    <div className="sm:col-span-2">
                      <FormInput
                        label="Email Address"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={form.personal.email}
                        onChange={(e) => updatePersonal('email', e.target.value)}
                        error={personalErrors.email}
                        autoComplete="email"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <FormInput
                        label="Residential Address"
                        required
                        placeholder="Street address, city, state / postal code"
                        value={form.personal.residentialAddress}
                        onChange={(e) => updatePersonal('residentialAddress', e.target.value)}
                        error={personalErrors.residentialAddress}
                        autoComplete="street-address"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-[20px] font-bold text-white">Employment Information</h2>
                    <p className="mt-1 text-[13px] text-[#a7adbf]">
                      Annual salary is evaluated strictly in <strong className="text-white">USD</strong> per the hackathon scoring thresholds (below 50,000 / 50,000–200,000 / above 200,000 USD).
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormSelect
                      label="Employment Type"
                      required
                      value={form.employment.employmentType}
                      onChange={(e) =>
                        updateEmployment('employmentType', e.target.value as EmploymentType | '')
                      }
                      error={employmentErrors.employmentType}
                      options={[
                        { value: 'salaried', label: 'Salaried Employee' },
                        { value: 'self_employed', label: 'Self-Employed' },
                        { value: 'business_owner', label: 'Business Owner' },
                        { value: 'contractor', label: 'Independent Contractor' },
                        { value: 'student', label: 'Student' },
                        { value: 'other', label: 'Other' },
                      ]}
                    />
                    <FormInput
                      label="Employer Name"
                      required
                      placeholder="Company or organisation"
                      value={form.employment.employerName}
                      onChange={(e) => updateEmployment('employerName', e.target.value)}
                      error={employmentErrors.employerName}
                    />
                    <FormInput
                      label="Annual Salary (USD)"
                      type="number"
                      min="0"
                      step="1000"
                      required
                      placeholder="e.g., 125000"
                      hint="Enter gross annual income in US Dollars (USD)."
                      value={form.employment.annualSalaryUsd}
                      onChange={(e) => updateEmployment('annualSalaryUsd', e.target.value)}
                      error={employmentErrors.annualSalaryUsd}
                    />
                    <FormInput
                      label="Existing Credit Card Count"
                      type="number"
                      min="0"
                      max="25"
                      step="1"
                      required
                      placeholder="e.g., 1"
                      hint="Total active credit cards currently held (0–25)."
                      value={form.employment.existingCreditCardCount}
                      onChange={(e) => updateEmployment('existingCreditCardCount', e.target.value)}
                      error={employmentErrors.existingCreditCardCount}
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-[20px] font-bold text-white">Identity Information</h2>
                    <p className="mt-1 text-[13px] text-[#a7adbf]">
                      Provide a government-issued identity document reference to attach to your application.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormSelect
                      label="Identity Document Type"
                      required
                      value={form.identity.documentType}
                      onChange={(e) =>
                        updateIdentity('documentType', e.target.value as IdentityDocumentType | '')
                      }
                      error={identityErrors.documentType}
                      options={[
                        { value: 'passport', label: 'Passport' },
                        { value: 'national_id', label: 'National ID' },
                        { value: 'drivers_license', label: "Driver's License" },
                        { value: 'tax_id', label: 'Tax Identification Number' },
                      ]}
                    />
                    <FormInput
                      label="Identity Document Number"
                      required
                      placeholder="e.g., P9024821"
                      value={form.identity.documentNumber}
                      onChange={(e) => updateIdentity('documentNumber', e.target.value)}
                      error={identityErrors.documentNumber}
                    />
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-[#f5ad4e]/25 bg-[#f5ad4e]/10 px-4 py-3.5 text-[12.5px] leading-relaxed text-[#ffe2ad]">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#f5ad4e]" />
                    <p>
                      Entering your document details does <strong className="font-semibold text-white">not</strong> imply live identity verification. Actual verification is performed by the backend service once connected.
                    </p>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-[20px] font-bold text-white">Review Your Application</h2>
                    <p className="mt-1 text-[13px] text-[#a7adbf]">
                      Confirm all details before submitting for credit score assessment.
                    </p>
                  </div>
                  <ApplicationSummary form={form} onEditStep={(idx) => setStep(idx)} />

                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/[0.08] bg-[#10131e] p-4 transition-colors hover:border-white/[0.16]">
                    <input
                      type="checkbox"
                      checked={form.confirmed}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, confirmed: e.target.checked }));
                        if (confirmError) setConfirmError('');
                      }}
                      className="mt-0.5 h-4 w-4 accent-[#147bff]"
                    />
                    <span className="text-[13px] leading-relaxed text-[#d2d7e5]">
                      I confirm that the personal, employment (USD), and identity information provided above is accurate and ready for credit assessment.
                    </span>
                  </label>
                  {confirmError && (
                    <p className="text-[12.5px] font-medium text-[#f06475]">{confirmError}</p>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation controls */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-6">
          <SecondaryButton onClick={handleBack} disabled={step === 0 || submitting}>
            <ArrowLeft className="h-4 w-4" />
            Previous
          </SecondaryButton>

          {step < 3 ? (
            <PrimaryButton onClick={handleNext}>
              Next Step
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
          ) : (
            <PrimaryButton size="lg" loading={submitting} onClick={handleSubmit}>
              Submit Application
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
          )}
        </div>
      </div>
    </PageShell>
  );
}
