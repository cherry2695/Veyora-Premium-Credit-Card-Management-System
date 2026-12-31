import { ArrowRight, Cpu, Layers, Lock, Server } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../components/common';
import { PageShell } from '../../components/PageShell';

const SERVICES = [
  {
    icon: Server,
    title: 'API Gateway',
    desc: 'Single entry point configured via VITE_API_BASE_URL. The React client never calls individual microservices directly.',
  },
  {
    icon: Layers,
    title: 'Application & Credit Rating Services',
    desc: 'Authoritative intake persistence, validation, and scoring logic determining Platinum, Gold, Visa, or Additional Documents outcomes.',
  },
  {
    icon: Cpu,
    title: 'Card Approval & Activation Service',
    desc: 'Assigns card category, credit limit, and masked card metadata once assessment completes.',
  },
  {
    icon: Lock,
    title: 'Auth & PIN Management Service',
    desc: 'Handles first-time PIN validation, PIN changes, and customer authentication. PIN values are never stored in browser storage.',
  },
];

export function AboutPage() {
  return (
    <PageShell>
      <div className="max-w-3xl">
        <StatusBadge status="WORKFLOW" labelOverride="HCLTech Hackathon Platform" />
        <h1 className="mt-4 text-[clamp(30px,4vw,48px)] font-extrabold leading-[1.08] tracking-[-0.03em] text-white">
          About <span className="veyora-gradient-text">VEYORA</span>
        </h1>
        <p className="mt-4 text-[15.5px] leading-relaxed text-[#a7adbf]">
          VEYORA is a digital credit card onboarding platform crafted for the HCLTech Hackathon. It pairs a high-contrast dark fintech design system with clean, API-ready frontend architecture—covering discovery, multi-step application intake, credit score assessment, card approval, first-time PIN setup, and a focused customer dashboard.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
        {SERVICES.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="veyora-panel rounded-[22px] p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#7447ff]/30 bg-[#7447ff]/14 text-[#c2a7ff]">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-[18px] font-bold text-white">{title}</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#a7adbf]">{desc}</p>
          </div>
        ))}
      </div>

      <div className="veyora-panel mt-10 rounded-[24px] p-7 sm:p-8">
        <h2 className="text-[22px] font-bold text-white">Frontend Design & Integration Principles</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 text-[14px] leading-relaxed text-[#a7adbf] md:grid-cols-3">
          <div>
            <p className="font-semibold text-white">No Silent Fallbacks</p>
            <p className="mt-1">
              Mock mode is strictly controlled by <code className="text-[#08b9f5]">VITE_USE_MOCK_API</code>. When connected to the live Java gateway, failures surface honestly to the user.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white">Truthful Data Only</p>
            <p className="mt-1">
              Dashboard screens show only application, credit score, approval, masked card, and profile data—no fabricated transactions or bank balances.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white">Secure Onboarding UX</p>
            <p className="mt-1">
              PINs are handled as ephemeral request inputs only and are never written to <code className="text-[#08b9f5]">localStorage</code> or <code className="text-[#08b9f5]">sessionStorage</code>.
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/apply">
            <PrimaryButton>
              Try the Application
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
          </Link>
          <Link to="/cards">
            <SecondaryButton>Explore Cards</SecondaryButton>
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
