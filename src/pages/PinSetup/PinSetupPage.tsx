import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  DemoModeBanner,
  ErrorMessage,
  PrimaryButton,
  SecondaryButton,
  SuccessScreen,
} from '../../components/common';
import { FormInput } from '../../components/forms/FormControls';
import { PageShell } from '../../components/PageShell';
import { setupPin } from '../../services/authService';
import type { PinSetupPayload } from '../../types/veyora';
import { formatCardNumberInput, hasErrors, validatePinSetup, type FieldErrors } from '../../utils/validation';

const INITIAL_STATE: PinSetupPayload = {
  cardNumber: '',
  firstTimePin: '',
  identityDocumentId: '',
  newPin: '',
  confirmNewPin: '',
};

/**
 * First-Time Login and PIN Setup.
 * SECURITY: PIN values are held strictly in transient React component state during
 * submission and cleared immediately after. They are NEVER stored in Web Storage.
 */
export function PinSetupPage() {
  const [values, setValues] = useState<PinSetupPayload>(INITIAL_STATE);
  const [errors, setErrors] = useState<FieldErrors<PinSetupPayload>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const update = <K extends keyof PinSetupPayload>(field: K, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (apiError) setApiError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validatePinSetup(values);
    setErrors(errs);
    if (hasErrors(errs)) return;

    setSubmitting(true);
    setApiError('');
    try {
      const res = await setupPin(values);
      // Clear sensitive PIN inputs from React state right after confirmation
      setValues(INITIAL_STATE);
      setSuccessMessage(res.message || 'Your card is ready.');
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Unable to complete PIN setup. Please verify your details.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (successMessage) {
    return (
      <PageShell maxWidthClass="max-w-[760px]">
        <SuccessScreen
          title="Your card is ready."
          message="Your new PIN has been confirmed by the authentication service. Sign in to view your active masked card and dashboard."
          actions={
            <>
              <PrimaryButton size="lg" onClick={() => navigate('/login')}>
                Continue to Login
                <ArrowRight className="h-4 w-4" />
              </PrimaryButton>
              <Link to="/">
                <SecondaryButton size="lg">Back to Home</SecondaryButton>
              </Link>
            </>
          }
        />
      </PageShell>
    );
  }

  return (
    <PageShell maxWidthClass="max-w-[680px]">
      <div className="mb-6">
        <DemoModeBanner compact />
      </div>

      <div className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#147bff]/35 bg-[#147bff]/14 text-[#08b9f5]">
          <KeyRound className="h-6 w-6" />
        </div>
        <h1 className="text-[clamp(28px,3.6vw,40px)] font-extrabold tracking-[-0.03em] text-white">
          First-Time Login & <span className="veyora-gradient-text">PIN Setup</span>
        </h1>
        <p className="mx-auto mt-2 max-w-md text-[14.5px] text-[#a7adbf]">
          Verify your issued card credentials and set your personal 4-digit card PIN before accessing your dashboard.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="veyora-panel mt-7 space-y-5 rounded-[24px] p-6 sm:p-8">
        {apiError && <ErrorMessage title="PIN setup failed" message={apiError} />}

        <FormInput
          label="Credit Card Number"
          required
          inputMode="numeric"
          placeholder="4532 0000 0000 0000"
          value={values.cardNumber}
          onChange={(e) => update('cardNumber', formatCardNumberInput(e.target.value))}
          error={errors.cardNumber}
          autoComplete="off"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            label="First-Time PIN"
            required
            isPasswordToggle
            inputMode="numeric"
            maxLength={6}
            placeholder="4–6 digit temporary PIN"
            value={values.firstTimePin}
            onChange={(e) => update('firstTimePin', e.target.value.replace(/\D/g, '').slice(0, 6))}
            error={errors.firstTimePin}
            autoComplete="off"
          />
          <FormInput
            label="Identity Document ID"
            required
            placeholder="e.g., P9024821"
            value={values.identityDocumentId}
            onChange={(e) => update('identityDocumentId', e.target.value)}
            error={errors.identityDocumentId}
            autoComplete="off"
          />
        </div>

        <div className="border-t border-white/[0.07] pt-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              label="New PIN"
              required
              isPasswordToggle
              inputMode="numeric"
              maxLength={4}
              placeholder="4-digit PIN"
              hint="Avoid repeating the same digit."
              value={values.newPin}
              onChange={(e) => update('newPin', e.target.value.replace(/\D/g, '').slice(0, 4))}
              error={errors.newPin}
              autoComplete="new-password"
            />
            <FormInput
              label="Confirm New PIN"
              required
              isPasswordToggle
              inputMode="numeric"
              maxLength={4}
              placeholder="Re-enter 4-digit PIN"
              value={values.confirmNewPin}
              onChange={(e) => update('confirmNewPin', e.target.value.replace(/\D/g, '').slice(0, 4))}
              error={errors.confirmNewPin}
              autoComplete="new-password"
            />
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#10131e] px-4 py-3 text-[12.5px] leading-relaxed text-[#a7adbf]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#22c58b]" />
          <p>
            PIN values are never cached in browser storage. Real first-time PIN validation and PIN rotation are performed strictly by the Java Authentication & PIN Management Service.
          </p>
        </div>

        <div className="pt-2">
          <PrimaryButton type="submit" fullWidth size="lg" loading={submitting}>
            Confirm & Set Up PIN
            <ArrowRight className="h-4 w-4" />
          </PrimaryButton>
        </div>

        <p className="text-center text-[13px] text-[#8d96ad]">
          Already configured your PIN?{' '}
          <Link to="/login" className="font-semibold text-[#08b9f5] hover:underline">
            Continue to Login
          </Link>
        </p>
      </form>
    </PageShell>
  );
}
