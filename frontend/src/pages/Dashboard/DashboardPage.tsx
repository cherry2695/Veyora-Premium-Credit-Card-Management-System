import {
  ArrowRight,
  CreditCard,
  Gauge,
  History,
  Menu,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCardTile } from '../../components/cards/CreditCardTile';
import { ScoreGauge } from '../../components/cards/ScoreGauge';
import {
  ConfirmationModal,
  DemoModeBanner,
  EmptyState,
  ErrorMessage,
  LoadingSpinner,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from '../../components/common';
import { Sidebar, type DashboardTab } from '../../components/navigation/Sidebar';
import { useAppContext } from '../../context/AppContext';
import { getDashboardOverview } from '../../services/dashboardService';
import type { CardTier, DashboardData } from '../../types/veyora';
import {
  formatDateOnly,
  formatDateTime,
  formatDocumentType,
  formatEmploymentType,
  formatStatusLabel,
  formatUsd,
} from '../../utils/format';

interface DashboardPageProps {
  initialTab?: DashboardTab;
}

function tierCardStyle(tier: CardTier) {
  if (tier === 'Platinum') {
    return {
      artworkKey: 'travel' as const,
      badgeIcon: 'plane' as const,
      badgeClass: 'bg-[#052470]/70 border-white/20',
      glowColor: 'rgba(28, 108, 255, 0.45)',
    };
  }
  if (tier === 'Gold') {
    return {
      artworkKey: 'business' as const,
      badgeIcon: 'briefcase' as const,
      badgeClass: 'bg-[#945a10]/55 border-white/20',
      glowColor: 'rgba(248, 178, 56, 0.4)',
    };
  }
  return {
    artworkKey: 'cashback' as const,
    badgeIcon: 'cashback' as const,
    badgeClass: 'bg-[#014f3b]/60 border-white/20',
    glowColor: 'rgba(18, 206, 148, 0.4)',
  };
}

/**
 * Customer Dashboard.
 * Strictly renders ONLY data returned by the backend (or clearly labeled demo data in mock mode):
 * application status, masked card, credit score/assessment, application history, and profile.
 * Never fabricates transactions, spending charts, rewards balances, or bank account numbers.
 */
export function DashboardPage({ initialTab = 'overview' }: DashboardPageProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { user, logout, isMockMode } = useAppContext();
  const navigate = useNavigate();

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDashboardOverview();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleConfirmLogout = async () => {
    await logout();
    setLogoutModalOpen(false);
    navigate('/login');
  };

  const displayName = user?.fullName || data?.customerName || 'Customer';

  return (
    <div className="flex min-h-screen w-full bg-[#080a10] text-white">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={() => setLogoutModalOpen(true)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-4 border-b border-white/[0.07] bg-[#0b0e17]/80 px-5 py-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open dashboard menu"
              className="flex lg:hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] bg-[#151a29] text-white"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#788096]">
                Customer Portal
              </p>
              <h1 className="truncate text-[18px] sm:text-[21px] font-bold tracking-[-0.02em] text-white">
                {activeTab === 'overview'
                  ? `Welcome, ${displayName}`
                  : activeTab === 'cards'
                  ? 'My Cards'
                  : activeTab === 'credit'
                  ? 'Credit Information'
                  : activeTab === 'history'
                  ? 'Application History'
                  : 'Account Profile'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isMockMode && <StatusBadge status="DEMO" labelOverride="Demo Data" />}
            <Link to="/apply" className="hidden sm:inline-flex">
              <SecondaryButton size="sm">New Application</SecondaryButton>
            </Link>
          </div>
        </header>

        {/* Body */}
        <main className="flex-1 px-5 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-[1120px] space-y-6">
            <DemoModeBanner compact />

            {loading ? (
              <LoadingSpinner label="Loading your VEYORA account..." />
            ) : error || !data ? (
              <ErrorMessage
                title="Dashboard unavailable"
                message={error || 'Unable to load account details from the gateway.'}
                onRetry={load}
              />
            ) : (
              <>
                {/* OVERVIEW */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <div className="veyora-panel rounded-2xl p-5">
                        <p className="text-[12px] font-medium text-[#8d96ad]">Application Status</p>
                        <div className="mt-2.5">
                          <StatusBadge status={data.applicationStatus} />
                        </div>
                      </div>
                      <div className="veyora-panel rounded-2xl p-5">
                        <p className="text-[12px] font-medium text-[#8d96ad]">Card Category</p>
                        <p className="mt-2 text-[22px] font-extrabold text-white">
                          {data.card ? data.card.category : 'Not Assigned'}
                        </p>
                      </div>
                      <div className="veyora-panel rounded-2xl p-5">
                        <p className="text-[12px] font-medium text-[#8d96ad]">Approved Credit Limit</p>
                        <p className="mt-2 text-[22px] font-extrabold text-[#08b9f5] tabular-nums">
                          {data.card ? formatUsd(data.card.creditLimitUsd) : 'N/A'}
                        </p>
                      </div>
                      <div className="veyora-panel rounded-2xl p-5">
                        <p className="text-[12px] font-medium text-[#8d96ad]">PIN Setup Status</p>
                        <p className="mt-2 text-[17px] font-bold text-white">
                          {!data.card
                            ? 'Not Applicable'
                            : data.card.pinSetupComplete
                            ? 'Completed'
                            : 'Pending Setup'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                      {/* Current card */}
                      <div className="veyora-panel rounded-[24px] p-6">
                        <div className="mb-4 flex items-center justify-between gap-2">
                          <h2 className="text-[18px] font-bold text-white">Current Card</h2>
                          <Link
                            to="/dashboard/cards"
                            className="text-[13px] font-semibold text-[#08b9f5] hover:underline"
                          >
                            View details
                          </Link>
                        </div>
                        {data.card ? (
                          <div className="mx-auto max-w-[380px]">
                            <CreditCardTile
                              title={data.card.category}
                              subtitle={
                                data.card.activationStatus === 'ACTIVE'
                                  ? 'Active Digital Card'
                                  : 'PIN Setup Required'
                              }
                              tierText={data.card.category}
                              artworkKey={tierCardStyle(data.card.category).artworkKey}
                              badgeIcon={tierCardStyle(data.card.category).badgeIcon}
                              badgeClass={tierCardStyle(data.card.category).badgeClass}
                              glowColor={tierCardStyle(data.card.category).glowColor}
                              maskedNumber={data.card.maskedCardNumber}
                              cardholderName={data.card.cardholderName}
                              expiry={data.card.expiry}
                              orientation="landscape"
                            />
                            {!data.card.pinSetupComplete && (
                              <div className="mt-4">
                                <Link to="/first-time-login">
                                  <PrimaryButton fullWidth>
                                    Set Up Your Card PIN
                                    <ArrowRight className="h-4 w-4" />
                                  </PrimaryButton>
                                </Link>
                              </div>
                            )}
                          </div>
                        ) : (
                          <EmptyState
                            icon={<CreditCard className="h-6 w-6" />}
                            title="No card issued"
                            description="An approved credit card has not been assigned to this application yet."
                          />
                        )}
                      </div>

                      {/* Account summary */}
                      <div className="veyora-panel flex flex-col justify-between rounded-[24px] p-6">
                        <div>
                          <h2 className="text-[18px] font-bold text-white">Account Summary</h2>
                          <dl className="mt-4 divide-y divide-white/[0.06] text-[14px]">
                            <div className="flex justify-between gap-4 py-3">
                              <dt className="text-[#8d96ad]">Customer Name</dt>
                              <dd className="font-semibold text-white">{displayName}</dd>
                            </div>
                            <div className="flex justify-between gap-4 py-3">
                              <dt className="text-[#8d96ad]">Application Reference</dt>
                              <dd className="font-mono font-semibold text-[#08b9f5]">
                                {data.applicationReference || '—'}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-4 py-3">
                              <dt className="text-[#8d96ad]">Card Activation Status</dt>
                              <dd className="font-semibold text-white">
                                {!data.card
                                  ? 'N/A'
                                  : data.card.activationStatus === 'ACTIVE'
                                  ? 'Active'
                                  : 'Pending PIN Setup'}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-4 py-3">
                              <dt className="text-[#8d96ad]">Credit Score</dt>
                              <dd className="font-bold text-white tabular-nums">
                                {data.assessment ? data.assessment.score : '—'}
                              </dd>
                            </div>
                          </dl>
                        </div>

                        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#10131e] px-4 py-3 text-[12px] text-[#a7adbf]">
                          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#22c58b]" />
                          <p>
                            Only application, credit rating, approval, and card status fields provided by the backend are displayed here—no synthetic transactions or balances.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* MY CARDS */}
                {activeTab === 'cards' && (
                  <div>
                    {data.card ? (
                      <div className="veyora-panel grid grid-cols-1 gap-8 rounded-[26px] p-6 sm:p-9 lg:grid-cols-2 lg:items-center">
                        <div className="mx-auto w-full max-w-[420px]">
                          <CreditCardTile
                            title={data.card.category}
                            subtitle={`VEYORA ${data.card.category} Card`}
                            tierText={data.card.category}
                            artworkKey={tierCardStyle(data.card.category).artworkKey}
                            badgeIcon={tierCardStyle(data.card.category).badgeIcon}
                            badgeClass={tierCardStyle(data.card.category).badgeClass}
                            glowColor={tierCardStyle(data.card.category).glowColor}
                            maskedNumber={data.card.maskedCardNumber}
                            cardholderName={data.card.cardholderName}
                            expiry={data.card.expiry}
                            orientation="landscape"
                          />
                        </div>
                        <div className="space-y-4">
                          <StatusBadge
                            status={
                              data.card.activationStatus === 'ACTIVE'
                                ? 'ACTIVE'
                                : 'PENDING_PIN_SETUP'
                            }
                          />
                          <h2 className="text-[26px] font-extrabold text-white">
                            VEYORA {data.card.category}
                          </h2>
                          <dl className="divide-y divide-white/[0.06] text-[14px]">
                            <div className="flex justify-between gap-4 py-2.5">
                              <dt className="text-[#8d96ad]">Card Number (Masked)</dt>
                              <dd className="font-mono font-semibold text-white">
                                {data.card.maskedCardNumber}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-4 py-2.5">
                              <dt className="text-[#8d96ad]">Credit Limit</dt>
                              <dd className="font-bold text-[#08b9f5] tabular-nums">
                                {formatUsd(data.card.creditLimitUsd)}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-4 py-2.5">
                              <dt className="text-[#8d96ad]">Expiry</dt>
                              <dd className="font-mono font-semibold text-white">
                                {data.card.expiry}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-4 py-2.5">
                              <dt className="text-[#8d96ad]">PIN Setup</dt>
                              <dd className="font-semibold text-white">
                                {data.card.pinSetupComplete ? 'Complete' : 'Pending'}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-4 py-2.5">
                              <dt className="text-[#8d96ad]">Application Reference</dt>
                              <dd className="font-mono text-[#08b9f5]">{data.card.reference}</dd>
                            </div>
                          </dl>
                          {!data.card.pinSetupComplete && (
                            <Link to="/first-time-login">
                              <PrimaryButton className="mt-2">
                                Complete PIN Setup
                                <ArrowRight className="h-4 w-4" />
                              </PrimaryButton>
                            </Link>
                          )}
                        </div>
                      </div>
                    ) : (
                      <EmptyState
                        icon={<CreditCard className="h-6 w-6" />}
                        title="No active digital card"
                        description="Submit an eligible credit card application or review your status to see your issued card here."
                        action={
                          <Link to="/apply">
                            <PrimaryButton>Apply for a Card</PrimaryButton>
                          </Link>
                        }
                      />
                    )}
                  </div>
                )}

                {/* CREDIT INFORMATION */}
                {activeTab === 'credit' && (
                  <div>
                    {data.assessment ? (
                      <div className="veyora-panel grid grid-cols-1 gap-8 rounded-[26px] p-6 sm:p-9 md:grid-cols-[260px_1fr] md:items-center">
                        <ScoreGauge score={data.assessment.score} />
                        <div className="space-y-4">
                          <h2 className="text-[22px] font-bold text-white">
                            Credit Assessment Details
                          </h2>
                          <dl className="divide-y divide-white/[0.06] text-[14px]">
                            <div className="flex justify-between gap-4 py-2.5">
                              <dt className="text-[#8d96ad]">Credit Score</dt>
                              <dd className="font-extrabold text-white tabular-nums">
                                {data.assessment.score}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-4 py-2.5">
                              <dt className="text-[#8d96ad]">Assessment Result</dt>
                              <dd className="font-semibold text-white">
                                {data.assessment.outcome === 'APPROVED'
                                  ? 'Approved'
                                  : 'Additional Documents Required'}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-4 py-2.5">
                              <dt className="text-[#8d96ad]">Card Category</dt>
                              <dd className="font-semibold text-white">
                                {data.approval?.cardCategory || 'N/A'}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-4 py-2.5">
                              <dt className="text-[#8d96ad]">Approved Credit Limit</dt>
                              <dd className="font-bold text-[#08b9f5] tabular-nums">
                                {data.approval?.creditLimitUsd
                                  ? formatUsd(data.approval.creditLimitUsd)
                                  : 'N/A'}
                              </dd>
                            </div>
                          </dl>
                          <p className="text-[13.5px] leading-relaxed text-[#a7adbf]">
                            {data.assessment.explanation}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <EmptyState
                        icon={<Gauge className="h-6 w-6" />}
                        title="No credit assessment yet"
                        description="Submit an application to receive your credit assessment score."
                      />
                    )}
                  </div>
                )}

                {/* APPLICATION HISTORY */}
                {activeTab === 'history' && (
                  <div className="veyora-panel rounded-[24px] p-6">
                    <h2 className="text-[19px] font-bold text-white">Application History</h2>
                    {data.history.length === 0 ? (
                      <div className="mt-5">
                        <EmptyState
                          icon={<History className="h-6 w-6" />}
                          title="No applications recorded"
                          description="Submitted applications returned by the backend will appear here."
                        />
                      </div>
                    ) : (
                      <div className="mt-5 overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left text-[13.5px]">
                          <thead>
                            <tr className="border-b border-white/[0.08] text-[11.5px] uppercase tracking-wider text-[#788096]">
                              <th className="py-3 pr-4 font-semibold">Reference</th>
                              <th className="py-3 pr-4 font-semibold">Submitted</th>
                              <th className="py-3 pr-4 font-semibold">Annual Salary (USD)</th>
                              <th className="py-3 pr-4 font-semibold">Existing Cards</th>
                              <th className="py-3 font-semibold">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/[0.05]">
                            {data.history.map((item) => (
                              <tr key={item.reference} className="hover:bg-white/[0.02]">
                                <td className="py-3.5 pr-4 font-mono font-semibold text-[#08b9f5]">
                                  <Link
                                    to={`/application/status/${encodeURIComponent(item.reference)}`}
                                    className="hover:underline"
                                  >
                                    {item.reference}
                                  </Link>
                                </td>
                                <td className="py-3.5 pr-4 text-[#cfd5e4]">
                                  {formatDateTime(item.submittedAt)}
                                </td>
                                <td className="py-3.5 pr-4 text-white tabular-nums">
                                  {formatUsd(item.annualSalaryUsd)}
                                </td>
                                <td className="py-3.5 pr-4 text-white tabular-nums">
                                  {item.existingCreditCardCount}
                                </td>
                                <td className="py-3.5">
                                  <StatusBadge
                                    status={item.status}
                                    labelOverride={formatStatusLabel(item.status)}
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* PROFILE */}
                {activeTab === 'profile' && (
                  <div className="veyora-panel rounded-[24px] p-6 sm:p-8">
                    {data.profile ? (
                      <>
                        <div className="flex items-center gap-4 border-b border-white/[0.08] pb-5">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#147bff]/35 bg-[#147bff]/14 text-[#08b9f5]">
                            <User className="h-6 w-6" />
                          </div>
                          <div>
                            <h2 className="text-[20px] font-bold text-white">
                              {data.profile.fullName}
                            </h2>
                            <p className="text-[13.5px] text-[#a7adbf]">{data.profile.email}</p>
                          </div>
                        </div>

                        <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 text-[14px]">
                          <div>
                            <dt className="text-[12px] text-[#788096]">Mobile Number</dt>
                            <dd className="mt-0.5 font-semibold text-white">
                              {data.profile.mobileNumber}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[12px] text-[#788096]">Date of Birth</dt>
                            <dd className="mt-0.5 font-semibold text-white">
                              {formatDateOnly(data.profile.dateOfBirth)}
                            </dd>
                          </div>
                          <div className="sm:col-span-2">
                            <dt className="text-[12px] text-[#788096]">Residential Address</dt>
                            <dd className="mt-0.5 font-semibold text-white">
                              {data.profile.residentialAddress}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[12px] text-[#788096]">Employment Type</dt>
                            <dd className="mt-0.5 font-semibold text-white">
                              {formatEmploymentType(data.profile.employmentType)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[12px] text-[#788096]">Employer Name</dt>
                            <dd className="mt-0.5 font-semibold text-white">
                              {data.profile.employerName}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[12px] text-[#788096]">Annual Salary (USD)</dt>
                            <dd className="mt-0.5 font-semibold text-white tabular-nums">
                              {formatUsd(data.profile.annualSalaryUsd)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[12px] text-[#788096]">Identity Document</dt>
                            <dd className="mt-0.5 font-semibold text-white">
                              {formatDocumentType(data.profile.documentType)} (
                              {data.profile.documentNumberMasked})
                            </dd>
                          </div>
                        </dl>
                      </>
                    ) : (
                      <EmptyState
                        icon={<User className="h-6 w-6" />}
                        title="No profile data available"
                        description="Customer profile information will appear here once returned by the backend."
                      />
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      <ConfirmationModal
        open={logoutModalOpen}
        title="Sign out of VEYORA?"
        description="You will be returned to the customer login screen. Any active in-memory session token will be cleared."
        confirmLabel="Logout"
        cancelLabel="Stay signed in"
        onConfirm={handleConfirmLogout}
        onClose={() => setLogoutModalOpen(false)}
      />
    </div>
  );
}
