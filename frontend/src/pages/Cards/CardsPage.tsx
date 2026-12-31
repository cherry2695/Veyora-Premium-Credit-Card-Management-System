import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Info, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { CreditCardTile } from '../../components/cards/CreditCardTile';
import { EmptyState, PrimaryButton, SecondaryButton, StatusBadge } from '../../components/common';
import { PageShell } from '../../components/PageShell';
import { getCardCatalog } from '../../services/cardService';
import type { CardCatalogItem } from '../../types/veyora';
import { formatUsd } from '../../utils/format';

export function CardsPage() {
  const catalog = useMemo(() => getCardCatalog(), []);
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [filter, setFilter] = useState<'all' | 'workflow' | 'illustrative'>('all');
  const [selectedCard, setSelectedCard] = useState<CardCatalogItem | null>(null);
  const query = searchParams.get('q') || '';

  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash) {
      const target = catalog.find((c) => c.slug === hash);
      if (target) setSelectedCard(target);
    }
  }, [location.hash, catalog]);

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((card) => {
      if (filter === 'workflow' && !card.isHackathonWorkflowTier) return false;
      if (filter === 'illustrative' && card.isHackathonWorkflowTier) return false;
      if (!q) return true;
      return (
        card.name.toLowerCase().includes(q) ||
        card.tagline.toLowerCase().includes(q) ||
        card.description.toLowerCase().includes(q) ||
        card.tierLabel.toLowerCase().includes(q)
      );
    });
  }, [catalog, filter, query]);

  return (
    <PageShell>
      {/* Header */}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <StatusBadge status="WORKFLOW" labelOverride="VEYORA Card Collection" />
          <h1 className="mt-4 text-[clamp(30px,4vw,48px)] font-extrabold leading-[1.08] tracking-[-0.03em] text-white">
            Explore <span className="veyora-gradient-text">Credit Cards</span>
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#a7adbf]">
            Browse all five VEYORA card categories matching our landing showcase. Only{' '}
            <strong className="text-white">Platinum</strong>,{' '}
            <strong className="text-white">Gold</strong>, and{' '}
            <strong className="text-white">Visa</strong> are issued through the HCLTech hackathon
            approval workflow; <strong className="text-white">Lifestyle</strong> and{' '}
            <strong className="text-white">Business</strong> are illustrative marketing previews.
          </p>
        </div>
        <Link to="/apply" className="shrink-0">
          <PrimaryButton size="lg">
            Apply for a Card
            <ArrowRight className="h-4 w-4" />
          </PrimaryButton>
        </Link>
      </div>

      {/* Transparency callout */}
      <div className="mt-7 flex items-start gap-3 rounded-2xl border border-[#147bff]/25 bg-[#147bff]/[0.08] px-5 py-4 text-[13.5px] leading-relaxed text-[#cfdcf5]">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#08b9f5]" />
        <p>
          Final card tier and credit limit are determined automatically after credit assessment:
          Score <strong className="text-white">500 → Platinum (40,000 USD)</strong>, Score{' '}
          <strong className="text-white">300 → Gold (20,000 USD)</strong>, Score{' '}
          <strong className="text-white">150 → Visa (10,000 USD)</strong>, and Score{' '}
          <strong className="text-white">50 → Additional Documents Required</strong>.
        </p>
      </div>

      {/* Filters & search */}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All 5 Categories' },
            { id: 'workflow', label: 'Approval Tiers (3)' },
            { id: 'illustrative', label: 'Illustrative Previews (2)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`rounded-full border px-4 py-2 text-[13px] font-semibold transition-all ${
                filter === tab.id
                  ? 'border-[#147bff]/50 bg-[#147bff]/20 text-white'
                  : 'border-white/[0.08] bg-[#151a29]/80 text-[#a7adbf] hover:border-white/[0.2] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative flex h-[40px] w-full sm:w-[270px] items-center rounded-full border border-white/[0.1] bg-[#10131e] px-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#8c95ac]" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              const val = e.target.value;
              if (val) setSearchParams({ q: val });
              else setSearchParams({});
            }}
            placeholder="Filter cards..."
            aria-label="Filter credit cards"
            className="mx-2.5 w-full bg-transparent text-[13.5px] text-white placeholder-[#687088] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setSearchParams({})}
              aria-label="Clear filter"
              className="text-[#8c95ac] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Cards Grid */}
      {filteredCards.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={<Search className="h-6 w-6" />}
            title="No matching cards"
            description="No credit card categories matched your current filter. Clear your search to explore all five cards."
            action={
              <SecondaryButton
                onClick={() => {
                  setFilter('all');
                  setSearchParams({});
                }}
              >
                Show All Cards
              </SecondaryButton>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCards.map((card, i) => (
            <motion.article
              key={card.slug}
              id={card.slug}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="veyora-panel flex flex-col justify-between rounded-[24px] p-5 transition-transform duration-300 hover:-translate-y-1"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <StatusBadge status={card.isHackathonWorkflowTier ? 'WORKFLOW' : 'ILLUSTRATIVE'} />
                  {card.workflowLimitUsd && (
                    <span className="text-[12.5px] font-bold text-[#08b9f5] tabular-nums">
                      {formatUsd(card.workflowLimitUsd)}
                    </span>
                  )}
                </div>

                <CreditCardTile
                  title={card.shortTitle}
                  subtitle={card.tagline}
                  tierText={card.tierLabel}
                  artworkKey={card.artworkKey}
                  badgeIcon={card.badgeIcon}
                  badgeClass={card.badgeClass}
                  glowColor={card.glowColor}
                  orientation="landscape"
                  className="w-full"
                />

                <h2 className="mt-5 text-[21px] font-bold tracking-[-0.02em] text-white">
                  {card.name}
                </h2>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#a7adbf]">
                  {card.description}
                </p>

                <ul className="mt-4 space-y-2">
                  {card.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-[13px] text-[#cfd5e4]">
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          card.isHackathonWorkflowTier ? 'text-[#22c58b]' : 'text-[#b64eff]'
                        }`}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center gap-3 pt-4 border-t border-white/[0.06]">
                <SecondaryButton size="sm" fullWidth onClick={() => setSelectedCard(card)}>
                  Explore
                </SecondaryButton>
                {card.isHackathonWorkflowTier ? (
                  <Link to="/apply" className="w-full">
                    <PrimaryButton size="sm" fullWidth>
                      Apply
                    </PrimaryButton>
                  </Link>
                ) : (
                  <Link to="/how-it-works" className="w-full">
                    <SecondaryButton size="sm" fullWidth>
                      Workflow Rules
                    </SecondaryButton>
                  </Link>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Card Detail Modal */}
      {selectedCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="card-detail-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="veyora-panel relative w-full max-w-lg rounded-[24px] p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={() => setSelectedCard(null)}
              aria-label="Close card details"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-[#a7adbf] hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <StatusBadge
              status={selectedCard.isHackathonWorkflowTier ? 'WORKFLOW' : 'ILLUSTRATIVE'}
            />
            <h2 id="card-detail-title" className="mt-3 text-[24px] font-extrabold text-white">
              {selectedCard.name}
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#a7adbf]">
              {selectedCard.description}
            </p>

            <div className="my-5">
              <CreditCardTile
                title={selectedCard.shortTitle}
                subtitle={selectedCard.tagline}
                tierText={selectedCard.tierLabel}
                artworkKey={selectedCard.artworkKey}
                badgeIcon={selectedCard.badgeIcon}
                badgeClass={selectedCard.badgeClass}
                glowColor={selectedCard.glowColor}
                orientation="landscape"
              />
            </div>

            {selectedCard.isHackathonWorkflowTier ? (
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/[0.08] bg-[#10131e] p-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#788096]">
                    Required Score
                  </p>
                  <p className="mt-1 text-[20px] font-extrabold text-white tabular-nums">
                    {selectedCard.workflowScore}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#788096]">
                    Credit Limit
                  </p>
                  <p className="mt-1 text-[20px] font-extrabold text-[#08b9f5] tabular-nums">
                    {selectedCard.workflowLimitUsd ? formatUsd(selectedCard.workflowLimitUsd) : 'N/A'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#b64eff]/30 bg-[#b64eff]/10 p-4 text-[13px] text-[#e0c8ff]">
                This card is part of the illustrative brand showcase only. Submitting an application
                evaluates eligibility strictly for Platinum, Gold, or Visa tiers (or flags
                Additional Documents Required).
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <SecondaryButton onClick={() => setSelectedCard(null)}>Close</SecondaryButton>
              <Link to="/apply" onClick={() => setSelectedCard(null)}>
                <PrimaryButton>
                  Start Application
                  <ArrowRight className="h-4 w-4" />
                </PrimaryButton>
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </PageShell>
  );
}
