import { ArrowRight, Info } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DemoModeBanner, ErrorMessage, PrimaryButton } from '../../components/common';
import { FormInput } from '../../components/forms/FormControls';
import { VeyoraLogoMark } from '../../components/Icons';
import { PageShell } from '../../components/PageShell';
import { useAppContext } from '../../context/AppContext';
import { loginCustomer } from '../../services/authService';
import type { LoginPayload } from '../../types/veyora';
import { hasErrors, validateLogin, type FieldErrors } from '../../utils/validation';

export function LoginPage() {
  const [form, setForm] = useState<LoginPayload>({
    identifier: '',
    password: '',
    rememberMe: false,
  });
  const [errors, setErrors] = useState<FieldErrors<LoginPayload>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const navigate = useNavigate();
  const { setUser, isMockMode } = useAppContext();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateLogin(form);
    setErrors(errs);
    if (hasErrors(errs)) return;

    setSubmitting(true);
    setApiError('');
    try {
      const session = await loginCustomer(form);
      setUser(session.user);
      navigate('/dashboard');
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Sign-in failed. Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell maxWidthClass="max-w-[540px]">
      <div className="mb-6">
        <DemoModeBanner compact />
      </div>

      <div className="veyora-panel rounded-[26px] p-7 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 inline-flex items-center gap-2.5">
            <VeyoraLogoMark className="h-9 w-9" />
            <span className="text-[22px] font-bold tracking-[-0.025em] text-white">VEYORA</span>
          </div>
          <h1 className="text-[26px] font-extrabold tracking-[-0.025em] text-white">
            Welcome Back
          </h1>
          <p className="mt-1.5 text-[14px] text-[#a7adbf]">
            Sign in to view your card status, credit assessment, and profile.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
          {apiError && <ErrorMessage title="Unable to sign in" message={apiError} />}

          <FormInput
            label="Email or Registered Identifier"
            required
            placeholder="you@example.com"
            value={form.identifier}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, identifier: e.target.value }));
              if (errors.identifier) setErrors((prev) => ({ ...prev, identifier: undefined }));
            }}
            error={errors.identifier}
            autoComplete="username"
          />

          <FormInput
            label="Password or Credential"
            required
            isPasswordToggle
            placeholder="Enter your password"
            value={form.password}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, password: e.target.value }));
              if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            error={errors.password}
            autoComplete="current-password"
          />

          {!isMockMode && (
            <label className="flex items-center gap-2.5 pt-1 text-[13px] text-[#a7adbf]">
              <input
                type="checkbox"
                checked={Boolean(form.rememberMe)}
                onChange={(e) => setForm((prev) => ({ ...prev, rememberMe: e.target.checked }))}
                className="h-4 w-4 accent-[#147bff]"
              />
              Remember this session (when supported by backend auth policy)
            </label>
          )}

          {isMockMode && (
            <div className="flex items-start gap-2 rounded-xl border border-[#b64eff]/25 bg-[#b64eff]/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-[#e0c8ff]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                In Mock API Mode, enter any valid email/identifier and 4+ character credential to preview the customer dashboard. No production credentials exist.
              </span>
            </div>
          )}

          <div className="pt-2">
            <PrimaryButton type="submit" fullWidth size="lg" loading={submitting}>
              Login
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
          </div>
        </form>

        <div className="mt-6 flex flex-col gap-2 border-t border-white/[0.07] pt-5 text-center text-[13px] text-[#a7adbf]">
          <p>
            First time activating your card?{' '}
            <Link to="/first-time-login" className="font-semibold text-[#08b9f5] hover:underline">
              Set up your PIN
            </Link>
          </p>
          <p>
            Don&apos;t have a card yet?{' '}
            <Link to="/apply" className="font-semibold text-[#c2a7ff] hover:underline">
              Apply for a Card
            </Link>
          </p>
        </div>
      </div>
    </PageShell>
  );
}
