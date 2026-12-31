import { ArrowRight, Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ScoreGauge } from '../../components/cards/ScoreGauge';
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
import { getCreditAssessment } from '../../services/creditService';
import type { CreditAssessmentResult } from '../../types/veyora';
import { formatDateTime } from '../../utils/format';

export function AssessmentPage() {
  const { reference: routeRef } = useParams();
  const navigate = useNavigate();
  const { activeReference, setActiveReference, mockScenario, isMockMode } = useAppContext();
  const resolvedRef = routeRef || activeReference || '';

  const [assessment, setAssessment] = useState<CreditAssessmentResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getCreditAssessment(resolvedRef);
      setAssessment(data);
      if (data.reference && !activeReference) setActiveReference(data.reference);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load credit assessment.');
      setAssessment(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [resolvedRef, mockScenario, isMockMode]);

  const nextPath =
    assessment?.outcome === 'ADDITIONAL_DOCUMENTS_REQUIRED'
      ? `/additional-documents/${encodeURIComponent(assessment.reference)}`
      : `/approval/${encodeURIComponent(assessment?.reference || '')}`;

  return (
    <PageShell maxWidthClass="max-w-[960px]">
      <div className="mb-6">
        <DemoModeBanner compact />
      </div>

      <div className="text-center">
        <StatusBadge status="UNDER_ASSESSMENT" labelOverride="Credit Rating Result" />
        <h1 className="mt-4 text-[clamp(28px,3.8vw,44px)] font-extrabold tracking-[-0.03em] text-white">
          Credit <span className="veyora-gradient-text">Assessment Result</span>
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-[14.5px] text-[#a7adbf]">
          Score evaluation returned by the Credit Rating Service (simulated in mock mode for frontend testing).
        </p>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Evaluating credit assessment..." />
        ) : error || !assessment ? (
          <ErrorMessage
            title="Assessment unavailable"
            message={error || 'No credit assessment data was returned.'}
            onRetry={load}
          />
        ) : (
          <div className="veyora-panel grid grid-cols-1 gap-8 rounded-[26px] p-7 sm:p-10 md:grid-cols-[280px_1fr] md:items-center">
            <div className="flex flex-col items-center">
              <ScoreGauge score={assessment.score} />
            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[12px] font-medium text-[#788096]">Customer</p>
                  <h2 className="text-[22px] font-bold text-white">{assessment.customerName}</h2>
                </div>
                <StatusBadge status={assessment.outcome === 'APPROVED' ? 'APPROVED' : 'ADDITIONAL_DOCUMENTS_REQUIRED'} />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-2xl border border-white/[0.08] bg-[#10131e] p-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#788096]">
                    Application Reference
                  </p>
                  <p className="mt-1 font-mono text-[14.5px] font-bold text-[#08b9f5]">
                    {assessment.reference}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#788096]">
                    Assessed On
                  </p>
                  <p className="mt-1 text-[13.5px] font-semibold text-white">
                    {formatDateTime(assessment.assessedAt)}
                  </p>
                </div>
                <div className="sm:col-span-2 pt-2 border-t border-white/[0.06]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#788096]">
                    Matched Rule Condition
                  </p>
                  <p className="mt-1 text-[13.5px] font-semibold text-white">
                    {assessment.matchedCondition}
                  </p>
                </div>
              </div>

              <p className="text-[14px] leading-relaxed text-[#cfd5e4]">{assessment.explanation}</p>

              <div className="flex items-start gap-2.5 rounded-xl border border-[#147bff]/25 bg-[#147bff]/[0.08] px-4 py-3 text-[12.5px] leading-relaxed text-[#cbdcf8]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#08b9f5]" />
                <p>{assessment.precedenceNote}</p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <PrimaryButton size="lg" onClick={() => navigate(nextPath)}>
                  {assessment.outcome === 'APPROVED'
                    ? 'View Card Approval'
                    : 'View Required Action'}
                  <ArrowRight className="h-4 w-4" />
                </PrimaryButton>
                <Link to="/how-it-works">
                  <SecondaryButton size="lg">Scoring Rules</SecondaryButton>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
