import { Check, Eye, EyeOff, Pencil } from 'lucide-react';
import { useState, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react';
import type { ApplicationFormData } from '../../types/veyora';
import { formatDocumentType, formatEmploymentType, formatUsd, maskDocumentNumber } from '../../utils/format';

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  isPasswordToggle?: boolean;
}

export function FormInput({
  label,
  error,
  hint,
  isPasswordToggle = false,
  type = 'text',
  id,
  className = '',
  ...rest
}: FormInputProps) {
  const [revealed, setRevealed] = useState(false);
  const inputId = id || label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const resolvedType = isPasswordToggle ? (revealed ? 'text' : 'password') : type;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-[13px] font-semibold text-[#e6e9f2]">
        {label}
        {rest.required && <span className="ml-1 text-[#08b9f5]">*</span>}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type={resolvedType}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={`h-[46px] w-full rounded-[12px] border bg-[#10131e] px-4 text-[14px] text-white placeholder-[#687088] transition-colors duration-200 focus:outline-none ${
            isPasswordToggle ? 'pr-11' : ''
          } ${
            error
              ? 'border-[#f06475]/70 focus:border-[#f06475]'
              : 'border-white/[0.1] hover:border-white/[0.2] focus:border-[#147bff]'
          } ${className}`}
          {...rest}
        />
        {isPasswordToggle && (
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? `Hide ${label}` : `Show ${label}`}
            className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#8c95ac] hover:bg-white/[0.06] hover:text-white"
          >
            {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="text-[12px] font-medium text-[#f06475]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-[12px] text-[#788096]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
  error?: string;
  hint?: string;
}

export function FormSelect({
  label,
  options,
  placeholder = 'Select an option',
  error,
  hint,
  id,
  className = '',
  ...rest
}: FormSelectProps) {
  const selectId = id || label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-[13px] font-semibold text-[#e6e9f2]">
        {label}
        {rest.required && <span className="ml-1 text-[#08b9f5]">*</span>}
      </label>
      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined}
        className={`h-[46px] w-full rounded-[12px] border bg-[#10131e] px-4 text-[14px] text-white transition-colors duration-200 focus:outline-none ${
          error
            ? 'border-[#f06475]/70 focus:border-[#f06475]'
            : 'border-white/[0.1] hover:border-white/[0.2] focus:border-[#147bff]'
        } ${className}`}
        {...rest}
      >
        <option value="" className="bg-[#10131e] text-[#788096]">
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#10131e] text-white">
            {opt.label}
          </option>
        ))}
      </select>
      {error ? (
        <p id={`${selectId}-error`} className="text-[12px] font-medium text-[#f06475]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${selectId}-hint`} className="text-[12px] text-[#788096]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function ProgressIndicator({
  steps,
  currentStep,
  onStepClick,
}: {
  steps: string[];
  currentStep: number;
  onStepClick?: (stepIndex: number) => void;
}) {
  return (
    <ol aria-label="Application progress" className="grid grid-cols-4 gap-2 sm:gap-3">
      {steps.map((label, idx) => {
        const done = idx < currentStep;
        const active = idx === currentStep;
        const clickable = done && Boolean(onStepClick);
        return (
          <li key={label} className="flex flex-col items-center gap-2 text-center">
            <button
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onStepClick?.(idx)}
              className={`group flex w-full flex-col items-center gap-2 focus:outline-none ${
                clickable ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              <div className="relative flex w-full items-center justify-center">
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-1/2 top-1/2 h-[2px] -translate-y-1/2 ${
                      idx <= currentStep
                        ? 'bg-gradient-to-r from-[#147bff] to-[#08b9f5]'
                        : 'bg-white/[0.08]'
                    }`}
                  />
                )}
                {idx < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 right-0 top-1/2 h-[2px] -translate-y-1/2 ${
                      idx < currentStep
                        ? 'bg-gradient-to-r from-[#08b9f5] to-[#7447ff]'
                        : 'bg-white/[0.08]'
                    }`}
                  />
                )}
                <span
                  className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-[13px] font-bold transition-all duration-300 ${
                    done
                      ? 'border-[#22c58b]/60 bg-[#22c58b]/20 text-[#5ae5b1]'
                      : active
                      ? 'border-[#08b9f5] bg-gradient-to-br from-[#147bff] to-[#7447ff] text-white shadow-[0_0_20px_rgba(8,185,245,0.4)]'
                      : 'border-white/[0.12] bg-[#10131e] text-[#788096]'
                  }`}
                >
                  {done ? <Check className="h-4 w-4" strokeWidth={2.8} /> : idx + 1}
                </span>
              </div>
              <span
                className={`text-[11px] sm:text-[12px] font-semibold tracking-[-0.005em] ${
                  active ? 'text-white' : done ? 'text-[#c2d4ea]' : 'text-[#6c748b]'
                }`}
              >
                {label}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4 border-b border-white/[0.05] last:border-b-0">
      <dt className="text-[12.5px] font-medium text-[#8d96ad]">{label}</dt>
      <dd className="text-[13.5px] font-semibold text-white sm:text-right break-words">{value || '—'}</dd>
    </div>
  );
}

export function ApplicationSummary({
  form,
  onEditStep,
}: {
  form: ApplicationFormData;
  onEditStep: (stepIndex: number) => void;
}) {
  const sections = [
    {
      title: 'Personal Information',
      stepIndex: 0,
      rows: [
        { label: 'Full Name', value: form.personal.fullName },
        { label: 'Date of Birth', value: form.personal.dateOfBirth },
        { label: 'Email Address', value: form.personal.email },
        { label: 'Mobile Number', value: form.personal.mobileNumber },
        { label: 'Residential Address', value: form.personal.residentialAddress },
      ],
    },
    {
      title: 'Employment Information',
      stepIndex: 1,
      rows: [
        { label: 'Employment Type', value: formatEmploymentType(form.employment.employmentType) },
        { label: 'Employer Name', value: form.employment.employerName },
        {
          label: 'Annual Salary (USD)',
          value: form.employment.annualSalaryUsd
            ? formatUsd(Number(form.employment.annualSalaryUsd))
            : '—',
        },
        {
          label: 'Existing Credit Cards',
          value: form.employment.existingCreditCardCount,
        },
      ],
    },
    {
      title: 'Identity Information',
      stepIndex: 2,
      rows: [
        { label: 'Document Type', value: formatDocumentType(form.identity.documentType) },
        { label: 'Document Number', value: maskDocumentNumber(form.identity.documentNumber) },
        { label: 'Verification Status', value: 'Pending backend confirmation' },
      ],
    },
  ];

  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <div
          key={section.title}
          className="rounded-2xl border border-white/[0.08] bg-[#10131e]/85 p-5"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-[14.5px] font-bold text-white">{section.title}</h3>
            <button
              type="button"
              onClick={() => onEditStep(section.stepIndex)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#1b2133] px-3 py-1 text-[12px] font-semibold text-[#7dc4ff] transition-colors hover:border-[#08b9f5]/50 hover:text-white"
            >
              <Pencil className="h-3 w-3" />
              Edit
            </button>
          </div>
          <dl>
            {section.rows.map((row) => (
              <SummaryRow key={row.label} label={row.label} value={row.value} />
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
