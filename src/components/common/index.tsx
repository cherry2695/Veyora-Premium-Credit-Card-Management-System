import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FlaskConical,
  Info,
  Loader2,
  X,
} from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useAppContext } from '../../context/AppContext';
import { MOCK_SCENARIO_OPTIONS } from '../../services/mockAdapter';
import type { ApplicationStatus } from '../../types/veyora';
import { formatStatusLabel } from '../../utils/format';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 'h-9 px-4 text-[13px]',
  md: 'h-11 px-5 text-[14px]',
  lg: 'h-12 px-7 text-[15px]',
};

export function PrimaryButton({
  children,
  loading = false,
  fullWidth = false,
  size = 'md',
  className = '',
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-[-0.01em] text-white transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080a10] disabled:cursor-not-allowed disabled:opacity-55 hover:brightness-110 active:scale-[0.98] ${
        SIZE_MAP[size]
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      style={{
        background: 'linear-gradient(95deg, #147BFF 0%, #3F63FF 52%, #7447FF 100%)',
        boxShadow: '0 8px 28px rgba(20, 123, 255, 0.34), inset 0 1px 0 rgba(255,255,255,0.22)',
      }}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  loading = false,
  fullWidth = false,
  size = 'md',
  className = '',
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-[#151a29]/90 font-semibold tracking-[-0.01em] text-[#eef1f8] transition-all duration-200 hover:border-white/[0.24] hover:bg-[#1b2133] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 disabled:cursor-not-allowed disabled:opacity-55 active:scale-[0.98] ${
        SIZE_MAP[size]
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function StatusBadge({
  status,
  labelOverride,
}: {
  status: ApplicationStatus | 'ILLUSTRATIVE' | 'WORKFLOW' | 'DEMO' | 'PENDING_PIN_SETUP';
  labelOverride?: string;
}) {
  const styles: Record<string, string> = {
    APPROVED: 'border-[#22c58b]/30 bg-[#22c58b]/12 text-[#5ae5b1]',
    ACTIVE: 'border-[#22c58b]/35 bg-[#22c58b]/14 text-[#5ae5b1]',
    SUBMITTED: 'border-[#08b9f5]/30 bg-[#08b9f5]/12 text-[#64d7ff]',
    UNDER_ASSESSMENT: 'border-[#147bff]/35 bg-[#147bff]/12 text-[#7cb6ff]',
    PENDING_PIN_SETUP: 'border-[#f5ad4e]/35 bg-[#f5ad4e]/12 text-[#ffd089]',
    ADDITIONAL_DOCUMENTS_REQUIRED: 'border-[#f5ad4e]/35 bg-[#f5ad4e]/12 text-[#ffd089]',
    WORKFLOW: 'border-[#147bff]/35 bg-[#147bff]/14 text-[#78b4ff]',
    ILLUSTRATIVE: 'border-[#7447ff]/35 bg-[#7447ff]/14 text-[#c2a7ff]',
    DEMO: 'border-[#b64eff]/35 bg-[#b64eff]/14 text-[#e0b2ff]',
  };

  const label =
    labelOverride ||
    (status === 'WORKFLOW'
      ? 'Hackathon Approval Tier'
      : status === 'ILLUSTRATIVE'
      ? 'Illustrative Showcase'
      : status === 'DEMO'
      ? 'Demo Mode'
      : status === 'PENDING_PIN_SETUP'
      ? 'PIN Setup Pending'
      : formatStatusLabel(status));

  const icon =
    status === 'APPROVED' || status === 'ACTIVE' ? (
      <CheckCircle2 className="h-3.5 w-3.5" />
    ) : status === 'ADDITIONAL_DOCUMENTS_REQUIRED' || status === 'PENDING_PIN_SETUP' ? (
      <AlertTriangle className="h-3.5 w-3.5" />
    ) : status === 'SUBMITTED' || status === 'UNDER_ASSESSMENT' ? (
      <Clock className="h-3.5 w-3.5" />
    ) : (
      <Info className="h-3.5 w-3.5" />
    );

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold tracking-[-0.005em] ${
        styles[status] || styles.SUBMITTED
      }`}
    >
      {icon}
      {label}
    </span>
  );
}

export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="relative flex h-12 w-12 items-center justify-center">
        <span className="absolute inset-0 rounded-full border-2 border-white/[0.08]" />
        <span className="h-12 w-12 animate-spin rounded-full border-2 border-transparent border-t-[#08b9f5] border-r-[#7447ff]" />
      </div>
      <p className="text-[14px] font-medium text-[#a7adbf]">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="veyora-panel flex flex-col items-center justify-center rounded-[22px] px-6 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#1b2133] text-[#08b9f5]">
        {icon}
      </div>
      <h3 className="text-[18px] font-bold tracking-[-0.015em] text-white">{title}</h3>
      <p className="mt-2 max-w-md text-[14px] leading-relaxed text-[#a7adbf]">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorMessage({
  title = 'Something went wrong',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#f06475]/35 bg-[#f06475]/10 px-5 py-4"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#f06475]" />
        <div>
          <p className="text-[14px] font-semibold text-white">{title}</p>
          <p className="mt-0.5 text-[13px] text-[#f5b4bc]">{message}</p>
        </div>
      </div>
      {onRetry && (
        <SecondaryButton size="sm" onClick={onRetry} className="shrink-0">
          Retry
        </SecondaryButton>
      )}
    </div>
  );
}

export function ConfirmationModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="veyora-panel relative w-full max-w-md rounded-[22px] p-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-[#a7adbf] hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
        <h3 id="confirm-modal-title" className="pr-8 text-[19px] font-bold text-white">
          {title}
        </h3>
        <p className="mt-2 text-[14px] leading-relaxed text-[#a7adbf]">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <SecondaryButton size="sm" onClick={onClose}>
            {cancelLabel}
          </SecondaryButton>
          <PrimaryButton size="sm" onClick={onConfirm}>
            {confirmLabel}
          </PrimaryButton>
        </div>
      </motion.div>
    </div>
  );
}

export function SuccessScreen({
  title,
  message,
  reference,
  actions,
}: {
  title: string;
  message: string;
  reference?: string;
  actions: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="veyora-panel mx-auto flex max-w-xl flex-col items-center rounded-[24px] px-7 py-10 text-center sm:px-10"
    >
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#22c58b]/35 bg-[#22c58b]/14 text-[#22c58b] shadow-[0_0_32px_rgba(34,197,139,0.28)]">
        <CheckCircle2 className="h-8 w-8" />
      </div>
      <h2 className="text-[26px] font-extrabold tracking-[-0.025em] text-white sm:text-[30px]">
        {title}
      </h2>
      <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-[#a7adbf]">{message}</p>
      {reference && (
        <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#10131e] px-5 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#788096]">
            Application Reference
          </p>
          <p className="mt-1 font-mono text-[16px] font-bold tracking-wide text-[#08b9f5]">
            {reference}
          </p>
        </div>
      )}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">{actions}</div>
    </motion.div>
  );
}

/**
 * Honest mock-mode indicator for hackathon evaluation.
 * Allows switching test scenarios (500 / 300 / 150 / 50) without embedding business rules in UI.
 * Never rendered when VITE_USE_MOCK_API=false.
 */
export function DemoModeBanner({ compact = false }: { compact?: boolean }) {
  const { isMockMode, mockScenario, setMockScenario } = useAppContext();
  if (!isMockMode) return null;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#b64eff]/25 bg-[#151a29]/85 px-4 ${
        compact ? 'py-2' : 'py-2.5'
      } text-[12.5px] text-[#d5daf0]`}
    >
      <div className="flex items-center gap-2">
        <FlaskConical className="h-4 w-4 shrink-0 text-[#b64eff]" />
        <span>
          <strong className="font-semibold text-white">Mock API Mode</strong> — Backend responses are simulated in-memory for frontend testing.
        </span>
      </div>
      <label className="flex items-center gap-2">
        <span className="text-[#a7adbf]">Test scenario:</span>
        <select
          value={mockScenario}
          onChange={(e) => setMockScenario(e.target.value as typeof mockScenario)}
          aria-label="Mock credit score scenario"
          className="rounded-lg border border-white/[0.12] bg-[#080a10] px-2.5 py-1 text-[12px] font-medium text-white focus:border-[#08b9f5] focus:outline-none"
        >
          {MOCK_SCENARIO_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
