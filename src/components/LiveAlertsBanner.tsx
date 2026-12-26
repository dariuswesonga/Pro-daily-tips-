import { useEffect, useState } from 'react';
import { Bell, ChevronRight, Crown, Radio, Trophy } from 'lucide-react';
import { AppNotification, VipSector } from '../types';

interface LiveAlertsBannerProps {
  notifications: AppNotification[];
  isRegistered: boolean;
  onOpenAlerts: () => void;
  onOpenVipSector: (sector: VipSector) => void;
  onOpenLiveTab: () => void;
  onOpenRegister: () => void;
}

export function LiveAlertsBanner({
  notifications,
  isRegistered,
  onOpenAlerts,
  onOpenVipSector,
  onOpenLiveTab,
  onOpenRegister,
}: LiveAlertsBannerProps) {
  const [index, setIndex] = useState(0);

  const items = notifications.slice(0, 6);
  const safeIndex = items.length > 0 ? index % items.length : 0;
  const active = items[safeIndex];

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [items.length]);

  if (!active) return null;

  const isVip = active.type === 'vip-win' || active.type === 'vip-promo';
  const Icon =
    active.type === 'vip-win'
      ? Trophy
      : active.type === 'vip-promo'
        ? Crown
        : active.type === 'kickoff' ||
            active.type === 'lineup' ||
            active.type === 'halftime' ||
            active.type === 'fulltime'
          ? Radio
          : Bell;

  const handleAction = () => {
    if (active.sector) {
      onOpenVipSector(active.sector);
    } else if (
      active.type === 'kickoff' ||
      active.type === 'lineup' ||
      active.type === 'halftime' ||
      active.type === 'fulltime'
    ) {
      onOpenLiveTab();
    } else {
      onOpenAlerts();
    }
  };

  return (
    <section
      aria-label="Automatic live updates"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
        isVip
          ? 'border-amber-500/40 bg-[#1a1816]'
          : 'border-emerald-500/30 bg-[#131c31]'
      }`}
    >
      <button
        type="button"
        onClick={handleAction}
        className="flex min-w-0 flex-1 items-start gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-md"
      >
        <Icon
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            isVip ? 'text-amber-400' : 'text-emerald-400'
          }`}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 text-xs font-semibold text-white">
            <span className="truncate">{active.title}</span>
            <span className="font-mono text-[10px] font-normal text-slate-400">
              {safeIndex + 1}/{items.length}
            </span>
          </p>
          <p className="mt-0.5 line-clamp-1 text-xs text-slate-300">
            {active.message}
          </p>
        </div>
      </button>

      <div className="flex items-center gap-2 shrink-0">
        {!isRegistered && (
          <button
            type="button"
            onClick={onOpenRegister}
            className="inline-flex min-h-[34px] items-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 cursor-pointer whitespace-nowrap"
          >
            Register
          </button>
        )}

        <button
          type="button"
          onClick={handleAction}
          className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            isVip
              ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
              : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
          }`}
        >
          <span>
            {active.ctaLabel ??
              (active.type === 'fulltime' ||
              active.type === 'halftime' ||
              active.type === 'kickoff' ||
              active.type === 'lineup'
                ? 'Live & FT'
                : 'Alerts')}
          </span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
