import { ArrowRight, CheckCircle2, FileText, Gauge, KeyRound, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../components/common';
import { PageShell } from '../../components/PageShell';

const STEPS = [
  {
    icon: FileText,
    step: '01',
    title: 'Submit Digital Application',
    desc: 'Complete Personal, Employment, and Identity information in our guided four-step onboarding flow and review before submitting.',
  },
  {
    icon: Gauge,
    step: '02',
    title: 'Credit Score Assessment',
    desc: 'The backend Credit Rating Service evaluates your application against the hackathon scoring conditions and returns a transparent score.',
  },
  {
    icon: CheckCircle2,
    step: '03',
    title: 'Card Tier Approval',
    desc: 'Eligible scores map directly to Platinum (40,000 USD), Gold (20,000 USD), or Visa (10,000 USD). Score 50 triggers Additional Documents Required.',
  },
  {
    icon: KeyRound,
    step: '04',
    title: 'First-Time Login & PIN Setup',
    desc: 'Approved customers validate their issued card number, first-time PIN, and identity document ID to configure a secure personal PIN.',
  },
  {
    icon: LayoutDashboard,
    step: '05',
    title: 'Customer Dashboard',
    desc: 'Sign in to inspect your masked digital card, credit assessment, application status history, and customer profile.',
  },
];

export function HowItWorksPage() {
  return (
    <PageShell>
      <div className="max-w-3xl">
        <StatusBadge status="WORKFLOW" labelOverride="Onboarding Journey" />
        <h1 className="mt-4 text-[clamp(30px,4vw,48px)] font-extrabold leading-[1.08] tracking-[-0.03em] text-white">
          How <span className="veyora-gradient-text">VEYORA</span> Works
        </h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-[#a7adbf]">
          A streamlined, transparent end-to-end credit card workflow designed for the HCLTech Hackathon—from application intake through PIN activation and dashboard access.
        </p>
      </div>

      {/* Step timeline */}
      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {STEPS.map(({ icon: Icon, step, title, desc }) => (
          <div key={step} className="veyora-panel rounded-[22px] p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#147bff]/30 bg-[#147bff]/14 text-[#08b9f5]">
                <Icon className="h-5 w-5" />
              </div>
              <span className="font-mono text-[13px] font-bold text-[#788096]">STEP {step}</span>
            </div>
            <h2 className="mt-5 text-[18px] font-bold text-white">{title}</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#a7adbf]">{desc}</p>
          </div>
        ))}
      </div>

      {/* Rule tables */}
      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="veyora-panel rounded-[22px] p-6">
          <h2 className="text-[20px] font-bold text-white">Credit Score Rules</h2>
          <p className="mt-1.5 text-[13px] text-[#a7adbf]">
            Annual salary thresholds are maintained strictly in USD without silent currency conversion.
          </p>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-white/[0.08] text-[11.5px] uppercase tracking-wider text-[#788096]">
                  <th className="py-2.5 pr-4 font-semibold">Condition</th>
                  <th className="py-2.5 text-right font-semibold">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-[#dce2f0]">
                <tr>
                  <td className="py-3 pr-4">Existing credit cards: 2 or more</td>
                  <td className="py-3 text-right font-bold text-[#ffd089] tabular-nums">300</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">Annual salary greater than 200,000 USD</td>
                  <td className="py-3 text-right font-bold text-[#64d7ff] tabular-nums">500</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">Annual salary between 50,000 and 200,000 USD</td>
                  <td className="py-3 text-right font-bold text-[#5ae5b1] tabular-nums">150</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">Annual salary below 50,000 USD</td>
                  <td className="py-3 text-right font-bold text-[#f5ad4e] tabular-nums">50</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 rounded-xl border border-[#f5ad4e]/25 bg-[#f5ad4e]/10 px-4 py-3 text-[12.5px] leading-relaxed text-[#ffe0aa]">
            <strong className="font-semibold">Precedence note:</strong> The problem statement does not specify precedence when multiple conditions apply. Score calculation remains authoritative in the Java backend.
          </p>
        </div>

        <div className="veyora-panel rounded-[22px] p-6">
          <h2 className="text-[20px] font-bold text-white">Card Approval Mapping</h2>
          <p className="mt-1.5 text-[13px] text-[#a7adbf]">
            Exact card category and limit assignment returned by the Approval Service.
          </p>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-white/[0.08] text-[11.5px] uppercase tracking-wider text-[#788096]">
                  <th className="py-2.5 pr-4 font-semibold">Score</th>
                  <th className="py-2.5 pr-4 font-semibold">Card Category</th>
                  <th className="py-2.5 text-right font-semibold">Credit Limit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-[#dce2f0]">
                <tr>
                  <td className="py-3 pr-4 font-bold text-[#64d7ff] tabular-nums">500</td>
                  <td className="py-3 pr-4 font-semibold text-white">Platinum</td>
                  <td className="py-3 text-right tabular-nums">40,000 USD</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-[#ffd089] tabular-nums">300</td>
                  <td className="py-3 pr-4 font-semibold text-white">Gold</td>
                  <td className="py-3 text-right tabular-nums">20,000 USD</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-[#5ae5b1] tabular-nums">150</td>
                  <td className="py-3 pr-4 font-semibold text-white">Visa</td>
                  <td className="py-3 text-right tabular-nums">10,000 USD</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-[#f5ad4e] tabular-nums">50</td>
                  <td className="py-3 pr-4 text-[#ffd089]">Additional Documents Required</td>
                  <td className="py-3 text-right text-[#788096]">N/A</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#10131e] px-4 py-3 text-[12.5px] text-[#a7adbf]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#22c58b]" />
            <p>
              Score 50 outcomes clearly report Additional Documents Required without displaying an approved card or limit, keeping out-of-scope review workflows honest.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-10 flex flex-wrap items-center gap-3">
        <Link to="/apply">
          <PrimaryButton size="lg">
            Apply for a Card
            <ArrowRight className="h-4 w-4" />
          </PrimaryButton>
        </Link>
        <Link to="/first-time-login">
          <SecondaryButton size="lg">First-Time PIN Setup</SecondaryButton>
        </Link>
      </div>
    </PageShell>
  );
}
