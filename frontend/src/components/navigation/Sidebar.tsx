import {
  CreditCard,
  Gauge,
  History,
  LayoutDashboard,
  LogOut,
  User,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { VeyoraLogoMark } from '../Icons';

export type DashboardTab = 'overview' | 'cards' | 'credit' | 'history' | 'profile';

interface SidebarProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: DashboardTab; label: string; icon: typeof LayoutDashboard; path: string }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/dashboard' },
  { id: 'cards', label: 'My Cards', icon: CreditCard, path: '/dashboard/cards' },
  { id: 'credit', label: 'Credit Information', icon: Gauge, path: '/dashboard/credit' },
  { id: 'history', label: 'Application History', icon: History, path: '/dashboard/history' },
  { id: 'profile', label: 'Profile', icon: User, path: '/dashboard/profile' },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  onLogout,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const content = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="mb-8 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <VeyoraLogoMark className="h-8 w-8" />
            <span className="text-[18px] font-bold tracking-[-0.025em] text-white">VEYORA</span>
          </Link>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="flex lg:hidden h-8 w-8 items-center justify-center rounded-lg text-[#a7adbf] hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon, path }) => {
            const active = activeTab === id;
            return (
              <Link
                key={id}
                to={path}
                onClick={() => {
                  onSelectTab(id);
                  onCloseMobile();
                }}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-all duration-200 ${
                  active
                    ? 'border border-[#147bff]/30 bg-gradient-to-r from-[#147bff]/20 to-[#7447ff]/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                    : 'border border-transparent text-[#a7adbf] hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <Icon className={`h-[18px] w-[18px] ${active ? 'text-[#08b9f5]' : ''}`} />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/[0.08] pt-4">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium text-[#f06475] transition-colors hover:bg-[#f06475]/10"
        >
          <LogOut className="h-[18px] w-[18px]" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 border-r border-white/[0.07] bg-[#0b0e17]/95">
        {content}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[90] flex lg:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[272px] max-w-[85vw] border-r border-white/[0.08] bg-[#0b0e17] shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
