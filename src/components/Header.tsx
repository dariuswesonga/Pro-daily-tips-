import { Bell, Check, Copy } from 'lucide-react';
import { TabView } from '../types';

interface HeaderProps {
  activeTab: TabView;
  onTabChange: (tab: TabView) => void;
  bookingCode: string;
  copiedCode: boolean;
  onCopyCode: () => void;
  slipCount: number;
  unreadCount: number;
  onOpenAlerts: () => void;
  memberInitial?: string;
}

const NAV_ITEMS: { id: TabView; label: string }[] = [
  { id: 'free', label: 'Free Tips' },
  { id: 'vip', label: 'VIP Picks' },
  { id: 'live', label: 'Live & FT' },
  { id: 'slip', label: 'Slip' },
  { id: 'manage', label: 'Manage' },
];

export function Header({
  activeTab,
  onTabChange,
  bookingCode,
  copiedCode,
  onCopyCode,
  slipCount,
  unreadCount,
  onOpenAlerts,
  memberInitial,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0b1120]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-16">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onTabChange('free')}
          className="font-display text-2xl font-bold tracking-wide text-slate-100 transition-colors hover:text-emerald-400 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-sm"
        >
          Pro Daily Tips
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-sm ${
                  isActive
                    ? item.id === 'vip'
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.id === 'slip' && slipCount > 0
                  ? `Slip (${slipCount})`
                  : item.label}
                {isActive && (
                  <span
                    className={`absolute inset-x-0 -bottom-[17px] h-0.5 ${
                      item.id === 'vip' ? 'bg-amber-400' : 'bg-emerald-500'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Alerts Bell + Primary Booking Code Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAlerts}
            aria-label={
              unreadCount > 0
                ? `Open alerts and account (${unreadCount} unread)`
                : 'Open alerts and account'
            }
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-[#131c31] text-slate-200 transition-colors hover:border-slate-700 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            {memberInitial ? (
              <span className="text-xs font-bold text-emerald-400">
                {memberInitial}
              </span>
            ) : (
              <Bell className="h-4 w-4" aria-hidden="true" />
            )}
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 font-mono text-[10px] font-bold leading-none text-slate-950">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onCopyCode}
            aria-label={`Copy booking code ${bookingCode}`}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              copiedCode
                ? 'bg-emerald-400 text-slate-950'
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
            }`}
          >
            {copiedCode ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-mono tabular-nums">{bookingCode}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
