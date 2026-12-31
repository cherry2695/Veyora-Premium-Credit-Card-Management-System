import { AlertTriangle, ArrowLeft, Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  DemoModeBanner,
  ErrorMessage,
  LoadingSpinner,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from '../../components/common';
import { PageShell } from '../../components/PageShell';
import { useAppContext } from '../../context/AppContext';
import { getApprovalDecision } from '../../services/cardService';
import type { ApprovalDecision } from '../../types/veyora';

/**
 * Dedicated Score 50 outcome screen.
 * Intentionally omits any approved card illustration or credit limit, and does NOT
 * invent an out-of-scope document upload or review workflow.
 */
export function AdditionalDocsPage() {
  const { reference: routeRef } = useParams();
  const { activeReference, isMockMode, mockScenario } = useAppContext();
  const resolvedRef = routeRef || activeReference || '';

  const [decision, setDecision] = useState<ApprovalDecision | null>(null);
  const [loading, setLoading] = useState(Boolean(resolvedRef || isMockMode));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!resolvedRef && !isMockMode) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    getApprovalDecision(resolvedRef)
      .then((res) => setDecision(res))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load status.'))
      .finally(() => setLoading(false));
  }, [resolvedRef, isMockMode, mockScenario]);

  const showPreviewMismatch = Boolean(decision && decision.score !== 50 && isMockMode);

  return (
    <PageShell maxWidthClass="max-w-[760px]">
      <div className="mb-6">
        <DemoModeBanner compact />
      </div>

      {loading ? (
        <LoadingSpinner label="Checking application status..." />
      ) : error ? (
        <ErrorMessage title="Unable to load status" message={error} />
      ) : (
        <div className="veyora-panel mx-auto flex flex-col items-center rounded-[26px] px-7 py-10 text-center sm:px-10">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#f5ad4e]/35 bg-[#f5ad4e]/12 text-[#f5ad4e] shadow-[0_0_32px_rgba(245,173,78,0.22)]">
            <AlertTriangle className="h-8 w-8" />
          </div>

          <StatusBadge status="ADDITIONAL_DOCUMENTS_REQUIRED" />

          <h1 className="mt-4 text-[clamp(26px,3.6vw,38px)] font-extrabold tracking-[-0.03em] text-white">
            Additional Documents Required
          </h1>

          <p className="mt-3 max-w-lg text-[14.5px] leading-relaxed text-[#a7adbf]">
            Based on your credit assessment score (<strong className="text-white">50</strong>), your
            application cannot be automatically approved right now and requires additional
            documentation before further review.
          </p>

          <div className="mt-6 grid w-full max-w-md grid-cols-1 gap-3 rounded-2xl border border-white/[0.08] bg-[#10131e] p-5 text-left sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#788096]">
                Application Reference
              </p>
              <p className="mt-1 font-mono text-[14.5px] font-bold text-[#08b9f5]">
                {showPreviewMismatch
                  ? 'Score 50 Preview'
                  : decision?.reference || resolvedRef || 'Pending Reference'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#788096]">
                Current Status
              </p>
              <p className="mt-1 text-[13.5px] font-semibold text-[#ffd089]">
                Additional Documents Required
              </p>
            </div>
          </div>

          {showPreviewMismatch && (
            <p className="mt-3 max-w-lg text-[12px] text-[#c8aaff]">
              Note: You opened this route directly while the seeded mock record is score {decision?.score}. Select <strong className="text-white">Score 50 — Docs Required</strong> in the mock scenario bar and submit <code className="text-[#08b9f5]">/apply</code> to test the full end-to-end flow.
            </p>
          )}

          <div className="mt-6 flex max-w-lg items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#10131e]/80 px-4 py-3.5 text-left text-[12.5px] leading-relaxed text-[#a7adbf]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#f5ad4e]" />
            <p>
              Per the hackathon problem statement, the additional-document submission and manual
              review process is <strong className="text-white">out of scope</strong> for this build.
              No credit card or credit limit has been assigned to this application.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/">
              <PrimaryButton>
                <ArrowLeft className="h-4 w-4" />
                Return to Home
              </PrimaryButton>
            </Link>
            <Link to="/how-it-works">
              <SecondaryButton>Review Scoring Rules</SecondaryButton>
            </Link>
          </div>
        </div>
      )}
    </PageShell>
  );
}
