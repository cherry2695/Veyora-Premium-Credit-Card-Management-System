import { Link } from 'react-router-dom';
import { VeyoraLogoMark } from '../Icons';

export function Footer() {
  return (
    <footer className="relative z-20 mt-16 border-t border-white/[0.06] bg-[#080a10]/90">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-5 py-10 sm:px-8 lg:px-12 xl:px-[68px] md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <Link to="/" className="inline-flex items-center gap-2.5 w-fit">
            <VeyoraLogoMark className="h-7 w-7" />
            <span className="text-[17px] font-bold tracking-[-0.025em] text-white">VEYORA</span>
          </Link>
          <p className="max-w-sm text-[12.5px] leading-relaxed text-[#788096]">
            Digital credit card onboarding and assessment platform built for the HCLTech Hackathon. Frontend preview prepared for Java API Gateway integration.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-2 text-[13.5px] font-medium text-[#a7adbf]">
          <Link to="/" className="transition-colors hover:text-white">Home</Link>
          <Link to="/cards" className="transition-colors hover:text-white">Cards</Link>
          <Link to="/how-it-works" className="transition-colors hover:text-white">How It Works</Link>
          <Link to="/about" className="transition-colors hover:text-white">About VEYORA</Link>
          <Link to="/apply" className="transition-colors hover:text-white">Apply</Link>
          <Link to="/first-time-login" className="transition-colors hover:text-white">PIN Setup</Link>
          <Link to="/login" className="transition-colors hover:text-white">Login</Link>
          <Link to="/dashboard" className="transition-colors hover:text-white">Dashboard</Link>
        </nav>
      </div>
    </footer>
  );
}
