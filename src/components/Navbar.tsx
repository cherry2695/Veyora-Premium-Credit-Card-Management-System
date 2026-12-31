import { motion } from 'framer-motion';
import {
  ChevronDown,
  Menu,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { StylizedAvatar } from './FloatingTiles';
import { RewardCoinIcon, SolidBagIcon, SolidBellIcon, VeyoraLogoMark } from './Icons';

interface NavbarProps {
  variant?: 'home' | 'inner';
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export function Navbar({ variant = 'inner', searchQuery, onSearchChange }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { user, activeReference } = useAppContext();

  const query = searchQuery !== undefined ? searchQuery : localSearch;
  const setQuery = (value: string) => {
    if (onSearchChange) onSearchChange(value);
    else setLocalSearch(value);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/cards?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/cards');
    }
    setMobileMenuOpen(false);
  };

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const navLinkClass = (path: string) =>
    `whitespace-nowrap text-[14px] lg:text-[14.5px] font-medium transition-colors duration-200 ${
      isActive(path) ? 'text-white' : 'text-[#b8bfcc] hover:text-white'
    }`;

  return (
    <motion.header
      initial={variant === 'home' ? { opacity: 0, y: -12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-50 w-full px-3.5 sm:px-8 lg:px-10 xl:px-[64px] pt-4 sm:pt-5 pb-2 sm:pb-3"
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2 sm:gap-4"
      >
        {/* Left: Brand + Nav Links + Search Pill */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-6 lg:gap-6 xl:gap-8">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 sm:gap-2.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <VeyoraLogoMark className="h-[27px] w-[27px] sm:h-[34px] sm:w-[34px] shrink-0" />
            <span className="text-[16px] sm:text-[20px] font-bold tracking-[-0.025em] text-white">
              VEYORA
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-5 lg:gap-6">
            <Link to="/cards" className={navLinkClass('/cards')}>
              Cards
            </Link>
            <Link to="/how-it-works" className={navLinkClass('/how-it-works')}>
              How It Works
            </Link>
            <Link to="/about" className={navLinkClass('/about')}>
              About
            </Link>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="hidden lg:flex relative h-[42px] w-[220px] xl:h-[44px] xl:w-[310px] items-center rounded-full border border-white/[0.06] bg-[#161923]/90 px-4 transition-colors duration-200 focus-within:border-white/[0.16] focus-within:bg-[#1a1e2a]"
          >
            <Search className="h-[16px] w-[16px] shrink-0 text-[#c9cfd9]" strokeWidth={2.2} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cards, offers..."
              aria-label="Search cards and offers"
              className="mx-3 w-full bg-transparent text-[13.5px] font-normal text-white placeholder-[#7d8494] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => navigate('/cards')}
              aria-label="Explore card categories"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#d4dae5] transition-colors hover:bg-white/10 hover:text-white"
            >
              <SlidersHorizontal className="h-[15px] w-[15px]" strokeWidth={2.2} />
            </button>
          </form>
        </div>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3.5 lg:gap-4 xl:gap-5">
          {variant === 'home' ? (
            <>
              {/* Bag icon links to credit card application */}
              <Link
                to="/apply"
                aria-label="Apply for a card"
                title="Apply for a Card"
                className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full text-[#f3f5f9] transition-all duration-200 hover:bg-white/[0.08] hover:text-white active:scale-95"
              >
                <SolidBagIcon className="h-[19px] w-[19px]" />
              </Link>

              {/* Bell icon links to application status */}
              <Link
                to={activeReference ? `/application/status/${encodeURIComponent(activeReference)}` : '/application/status'}
                aria-label="Application status"
                title="Application Status"
                className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#f3f5f9] transition-all duration-200 hover:bg-white/[0.08] hover:text-white active:scale-95"
              >
                <SolidBellIcon className="h-[18px] w-[18px] sm:h-[20px] sm:w-[20px]" />
                <span
                  aria-hidden="true"
                  className="absolute right-[5px] top-[5px] sm:right-[7px] sm:top-[6px] h-[7px] w-[7px] sm:h-[8px] sm:w-[8px] rounded-full bg-[#ff4b3a] ring-2 ring-[#07080d]"
                />
              </Link>

              {/* Showcase pill preserved on homepage; routes to Apply / How It Works */}
              <div className="flex h-[34px] sm:h-[44px] items-center gap-1.5 sm:gap-2.5 rounded-full border border-white/[0.11] bg-[#0f121a]/95 pl-1 pr-1 sm:pl-2 sm:pr-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                <RewardCoinIcon className="h-[20px] w-[20px] sm:h-[24px] sm:w-[24px] shrink-0" />
                <Link
                  to="/how-it-works"
                  title="Demo preview indicator — click to view How It Works"
                  className="text-[12px] sm:text-[14.5px] font-semibold tabular-nums tracking-[-0.01em] text-[#f2f4f8] hover:text-cyan-300 transition-colors"
                >
                  1,250
                </Link>
                <Link
                  to="/apply"
                  aria-label="Apply for a credit card"
                  className="flex h-[22px] w-[22px] sm:h-[27px] sm:w-[27px] shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#2f8dff] to-[#0f56f5] text-white shadow-[0_0_14px_rgba(28,118,255,0.48)] transition-transform duration-150 hover:scale-105 active:scale-95"
                >
                  <Plus className="h-[13px] w-[13px] sm:h-[15px] sm:w-[15px]" strokeWidth={2.6} />
                </Link>
              </div>
            </>
          ) : (
            <>
              <Link
                to="/first-time-login"
                className="hidden sm:inline-flex whitespace-nowrap text-[13.5px] font-medium text-[#b8bfcc] transition-colors hover:text-white"
              >
                PIN Setup
              </Link>
              <Link
                to="/apply"
                className="hidden sm:inline-flex h-[38px] items-center justify-center whitespace-nowrap rounded-full px-4 text-[13px] font-semibold text-white transition-all hover:brightness-110 active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(95deg, #147BFF 0%, #3F63FF 52%, #7447FF 100%)',
                  boxShadow: '0 6px 20px rgba(20, 123, 255, 0.3)',
                }}
              >
                Apply for a Card
              </Link>
            </>
          )}

          {/* Avatar -> Dashboard when authenticated, else Login */}
          <Link
            to={user ? '/dashboard' : '/login'}
            aria-label={user ? 'Open customer dashboard' : 'Customer login'}
            title={user ? `Dashboard (${user.fullName})` : 'Login'}
            className="group relative flex h-[34px] w-[34px] sm:h-[44px] sm:w-[44px] shrink-0 items-center justify-center rounded-[11px] sm:rounded-[14px] border border-white/[0.16] bg-[#0a0c12] p-[2px] sm:p-[2.5px] transition-colors duration-200 hover:border-white/[0.32] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <div className="h-full w-full overflow-hidden rounded-[8px] sm:rounded-[11px]">
              <StylizedAvatar />
            </div>
            <span
              aria-hidden="true"
              className="hidden sm:flex absolute -bottom-[2px] -right-[2px] h-[18px] w-[18px] items-center justify-center rounded-[6px] border border-white/[0.24] bg-[#0a0c12] text-white shadow-md transition-transform duration-200 group-hover:translate-y-[1px]"
            >
              <ChevronDown className="h-[10px] w-[10px]" strokeWidth={2.8} />
            </span>
          </Link>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="flex md:hidden h-8 w-8 items-center justify-center rounded-full border border-white/[0.1] bg-[#12151f] text-white"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Collapsible mobile nav + search drawer */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 rounded-2xl border border-white/[0.08] bg-[#10131d]/95 p-4 backdrop-blur-xl md:hidden"
        >
          <form
            onSubmit={handleSearchSubmit}
            className="flex h-[42px] items-center rounded-full border border-white/[0.08] bg-[#181c28] px-3.5"
          >
            <Search className="h-4 w-4 shrink-0 text-[#9ca3af]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cards, offers..."
              aria-label="Search cards and offers"
              className="mx-2.5 w-full bg-transparent text-[13.5px] text-white placeholder-[#7d8494] focus:outline-none"
            />
          </form>
          <div className="mt-3 flex flex-col gap-1">
            {[
              { to: '/', label: 'Home' },
              { to: '/cards', label: 'Cards' },
              { to: '/how-it-works', label: 'How It Works' },
              { to: '/about', label: 'About VEYORA' },
              { to: '/apply', label: 'Apply for a Card' },
              { to: '/first-time-login', label: 'First-Time Login & PIN Setup' },
              { to: user ? '/dashboard' : '/login', label: user ? 'Dashboard' : 'Login' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-[14.5px] font-medium text-[#d2d7e2] hover:bg-white/[0.06] hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </motion.header>
  );
}
