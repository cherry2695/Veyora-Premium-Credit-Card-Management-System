import { ArrowRight, FileSearch } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  DemoModeBanner,
  EmptyState,
  ErrorMessage,
  LoadingSpinner,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from '../../components/common';
import { PageShell } from '../../components/PageShell';
import { useAppContext } from '../../context/AppContext';
import { getApplicationStatus } from '../../services/applicationService';
import type { ApplicationRecord } from '../../types/veyora';
import { formatDateTime, formatDocumentType, formatEmploymentType, formatUsd } from '../../utils/format';

export function ApplicationStatusPage() {
  const { reference: routeRef } = useParams();
  const { activeReference, isMockMode } = useAppContext();
  const resolvedRef = routeRef || activeReference || (isMockMode ? 'latest' : '');

  const [record, setRecord] = useState<ApplicationRecord | null>(null);
  const [loading, setLoading] = useState(Boolean(resolvedRef));
  const [error, setError] = useState('');

  const load = async () => {
    if (!resolvedRef) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await getApplicationStatus(resolvedRef);
      setRecord(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to retrieve application status.');
      setRecord(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [resolvedRef]);

  return (
    <PageShell maxWidthClass="max-w-[820px]">
      <div className="mb-6">
        <DemoModeBanner compact />
      </div>

      <h1 className="text-[clamp(28px,3.6vw,40px)] font-extrabold tracking-[-0.03em] text-white">
        Application <span className="veyora-gradient-text">Submission Status</span>
      </h1>
      <p className="mt-2 text-[14.5px] text-[#a7adbf]">
        Review your submitted application record and proceed to credit score assessment.
      </p>

      <div className="mt-7">
        {loading ? (
          <LoadingSpinner label="Retrieving application status..." />
        ) : error || !record ? (
          <div className="space-y-4">
            {error && <ErrorMessage title="Status unavailable" message={error} onRetry={load} />}
            <EmptyState
              icon={<FileSearch className="h-6 w-6" />}
              title="No active application found"
              description="Submit a new VEYORA credit card application to generate an application reference and view live status updates."
              action={
                <Link to="/apply">
                  <PrimaryButton>
                    Apply for a Card
                    <ArrowRight className="h-4 w-4" />
                  </PrimaryButton>
                </Link>
              }
            />
          </div>
        ) : (
          <div className="veyora-panel rounded-[24px] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-5">
              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#788096]">
                  Application Reference
                </p>
                <p className="mt-1 font-mono text-[20px] font-bold text-[#08b9f5]">
                  {record.reference}
                </p>
              </div>
              <StatusBadge status={record.status} />
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 text-[14px]">
              <div>
                <dt className="text-[12px] text-[#788096]">Applicant</dt>
                <dd className="mt-0.5 font-semibold text-white">{record.applicantName}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#788096]">Submitted On</dt>
                <dd className="mt-0.5 font-semibold text-white">{formatDateTime(record.submittedAt)}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#788096]">Employment</dt>
                <dd className="mt-0.5 font-semibold text-white">
                  {formatEmploymentType(record.employmentType)} • {record.employerName}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#788096]">Annual Salary (USD)</dt>
                <dd className="mt-0.5 font-semibold text-white tabular-nums">
                  {formatUsd(record.annualSalaryUsd)}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#788096]">Existing Credit Cards</dt>
                <dd className="mt-0.5 font-semibold text-white tabular-nums">
                  {record.existingCreditCardCount}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#788096]">Identity Document</dt>
                <dd className="mt-0.5 font-semibold text-white">
                  {formatDocumentType(record.documentType)} ({record.documentNumberMasked})
                </dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-wrap gap-3 border-t border-white/[0.08] pt-6">
              <Link to={`/assessment/${encodeURIComponent(record.reference)}`}>
                <PrimaryButton>
                  View Credit Assessment
                  <ArrowRight className="h-4 w-4" />
                </PrimaryButton>
              </Link>
              <Link to="/apply">
                <SecondaryButton>Start New Application</SecondaryButton>
              </Link>
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
