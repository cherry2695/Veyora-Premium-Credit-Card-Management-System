import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CreditCardTile } from '../../components/cards/CreditCardTile';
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
import type { ApprovalDecision, CardTier } from '../../types/veyora';
import { formatUsd } from '../../utils/format';

function cardVisualForTier(tier: CardTier) {
  if (tier === 'Platinum') {
    return {
      artworkKey: 'travel' as const,
      badgeIcon: 'plane' as const,
      badgeClass: 'bg-[#052470]/70 border-white/20',
      glowColor: 'rgba(28, 108, 255, 0.5)',
      subtitle: 'Approved Platinum Tier',
    };
  }
  if (tier === 'Gold') {
    return {
      artworkKey: 'business' as const,
      badgeIcon: 'briefcase' as const,
      badgeClass: 'bg-[#945a10]/55 border-white/20',
      glowColor: 'rgba(248, 178, 56, 0.44)',
      subtitle: 'Approved Gold Tier',
    };
  }
  return {
    artworkKey: 'cashback' as const,
    badgeIcon: 'cashback' as const,
    badgeClass: 'bg-[#014f3b]/60 border-white/20',
    glowColor: 'rgba(18, 206, 148, 0.44)',
    subtitle: 'Approved Visa Tier',
  };
}

export function ApprovalPage() {
  const { reference: routeRef } = useParams();
  const navigate = useNavigate();
  const { activeReference, mockScenario, isMockMode } = useAppContext();
  const resolvedRef = routeRef || activeReference || '';

  const [decision, setDecision] = useState<ApprovalDecision | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getApprovalDecision(resolvedRef);
      if (!res.approved || res.score === 50 || !res.cardCategory) {
        navigate(`/additional-documents/${encodeURIComponent(res.reference)}`, { replace: true });
        return;
      }
      setDecision(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to retrieve approval result.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [resolvedRef, mockScenario, isMockMode]);

  return (
    <PageShell maxWidthClass="max-w-[1020px]">
      <div className="mb-6">
        <DemoModeBanner compact />
      </div>

      {loading ? (
        <LoadingSpinner label="Preparing your card decision..." />
      ) : error || !decision || !decision.cardCategory || !decision.creditLimitUsd ? (
        <ErrorMessage
          title="Approval decision unavailable"
          message={error || 'Unable to load an approved card result.'}
          onRetry={load}
        />
      ) : (
        <div className="veyora-panel overflow-hidden rounded-[26px] p-7 sm:p-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
            {/* Animated Card Reveal */}
            <motion.div
              initial={{ opacity: 0, y: 42, scale: 0.9, rotate: -4 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto w-full max-w-[400px]"
            >
              <CreditCardTile
                title={decision.cardCategory}
                subtitle={cardVisualForTier(decision.cardCategory).subtitle}
                tierText={`${decision.cardCategory} • ${formatUsd(decision.creditLimitUsd)}`}
                artworkKey={cardVisualForTier(decision.cardCategory).artworkKey}
                badgeIcon={cardVisualForTier(decision.cardCategory).badgeIcon}
                badgeClass={cardVisualForTier(decision.cardCategory).badgeClass}
                glowColor={cardVisualForTier(decision.cardCategory).glowColor}
                cardholderName={decision.customerName}
                maskedNumber="•••• •••• •••• ••••"
                orientation="landscape"
              />
            </motion.div>

            {/* Approval Details */}
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge status="APPROVED" />
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#64d7ff]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Score {decision.score}
                </span>
              </div>

              <h1 className="mt-4 text-[clamp(28px,3.6vw,40px)] font-extrabold leading-[1.08] tracking-[-0.03em] text-white">
                Congratulations,{' '}
                <span className="veyora-gradient-text">{decision.customerName.split(' ')[0]}!</span>
              </h1>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[#a7adbf]">{decision.message}</p>

              <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-white/[0.08] bg-[#10131e] p-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#788096]">
                    Card Category
                  </p>
                  <p className="mt-1 text-[20px] font-extrabold text-white">
                    {decision.cardCategory}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#788096]">
                    Approved Credit Limit
                  </p>
                  <p className="mt-1 text-[20px] font-extrabold text-[#22c58b] tabular-nums">
                    {formatUsd(decision.creditLimitUsd)}
                  </p>
                </div>
                <div className="col-span-2 pt-2 border-t border-white/[0.06]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#788096]">
                    Application Reference
                  </p>
                  <p className="mt-1 font-mono text-[14px] font-bold text-[#08b9f5]">
                    {decision.reference}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-[12.5px] font-semibold uppercase tracking-wider text-[#8d96ad]">
                  Next Steps
                </p>
                <ul className="mt-2.5 space-y-2">
                  {decision.nextSteps.map((step) => (
                    <li key={step} className="flex items-start gap-2.5 text-[13.5px] text-[#dce2f0]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22c58b]" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/first-time-login">
                  <PrimaryButton size="lg">
                    Set Up Your Card PIN
                    <ArrowRight className="h-4 w-4" />
                  </PrimaryButton>
                </Link>
                <Link to="/dashboard">
                  <SecondaryButton size="lg">Open Dashboard</SecondaryButton>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
