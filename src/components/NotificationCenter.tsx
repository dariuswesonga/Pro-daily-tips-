import { useState } from 'react';
import {
  Bell,
  CheckCheck,
  Clock,
  Crown,
  LogIn,
  LogOut,
  ShieldCheck,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { isBrowserNotificationSupported } from '../lib/cloudSync';
import {
  AppNotification,
  MemberProfile,
  NotificationType,
  VipSector,
} from '../types';

interface NotificationCenterProps {
  open: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  readIds: Set<string>;
  member: MemberProfile | null;
  authBusy: boolean;
  authError: string;
  onSignIn: () => void;
  onSignOut: () => void;
  onMarkRead: (notifId: string) => void;
  onMarkAllRead: () => void;
  onUpdatePrefs: (
    patch: Partial<
      Pick<
        MemberProfile,
        | 'notifyKickoff'
        | 'notifyHalftimeFulltime'
        | 'notifyNewSelections'
        | 'notifyVipWins'
        | 'browserPushEnabled'
      >
    >
  ) => void;
  onOpenVipSector: (sector: VipSector) => void;
  onOpenLiveTab: () => void;
}

type FeedFilter = 'all' | 'vip' | 'matches';

function formatRelativeTime(ms: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function getTypeMeta(type: NotificationType): {
  label: string;
  colorClass: string;
  Icon: typeof Bell;
} {
  switch (type) {
    case 'vip-win':
      return {
        label: 'VIP Win',
        colorClass: 'text-amber-400',
        Icon: Trophy,
      };
    case 'vip-promo':
      return {
        label: 'VIP Offer',
        colorClass: 'text-amber-400',
        Icon: Crown,
      };
    case 'selection':
      return {
        label: 'New Pick',
        colorClass: 'text-emerald-400',
        Icon: Zap,
      };
    case 'halftime':
      return {
        label: 'Half-Time',
        colorClass: 'text-sky-400',
        Icon: Clock,
      };
    case 'fulltime':
      return {
        label: 'Full-Time',
        colorClass: 'text-emerald-400',
        Icon: CheckCheck,
      };
    case 'lineup':
      return {
        label: 'Lineup',
        colorClass: 'text-sky-400',
        Icon: ShieldCheck,
      };
    case 'kickoff':
    default:
      return {
        label: 'Kickoff',
        colorClass: 'text-emerald-400',
        Icon: Bell,
      };
  }
}

export function NotificationCenter({
  open,
  onClose,
  notifications,
  readIds,
  member,
  authBusy,
  authError,
  onSignIn,
  onSignOut,
  onMarkRead,
  onMarkAllRead,
  onUpdatePrefs,
  onOpenVipSector,
  onOpenLiveTab,
}: NotificationCenterProps) {
  const [filter, setFilter] = useState<FeedFilter>('all');
  const [activeView, setActiveView] = useState<'feed' | 'settings'>('feed');

  if (!open) return null;

  const filtered = notifications.filter((n) => {
    if (filter === 'vip') {
      return n.type === 'vip-win' || n.type === 'vip-promo';
    }
    if (filter === 'matches') {
      return (
        n.type === 'kickoff' ||
        n.type === 'lineup' ||
        n.type === 'halftime' ||
        n.type === 'fulltime' ||
        n.type === 'selection'
      );
    }
    return true;
  });

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;
  const pushSupported = isBrowserNotificationSupported();

  const handleBrowserPushToggle = async () => {
    if (!member) return;
    if (!member.browserPushEnabled && pushSupported) {
      try {
        const perm = await Notification.requestPermission();
        onUpdatePrefs({ browserPushEnabled: perm === 'granted' });
        return;
      } catch {
        onUpdatePrefs({ browserPushEnabled: false });
        return;
      }
    }
    onUpdatePrefs({ browserPushEnabled: !member.browserPushEnabled });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Alerts and Member Settings"
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-[#0b1120] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold tracking-wide text-white">
              Alerts &amp; Account
            </h2>
            {unreadCount > 0 && (
              <span className="font-mono text-xs font-bold tabular-nums text-amber-400">
                ({unreadCount})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close alerts panel"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Feed / Settings Switch */}
        <div className="grid grid-cols-2 border-b border-slate-800/80 px-5 pt-3">
          <button
            type="button"
            onClick={() => setActiveView('feed')}
            className={`pb-3 text-xs font-semibold transition-colors cursor-pointer border-b-2 ${
              activeView === 'feed'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Live Alerts ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveView('settings')}
            className={`pb-3 text-xs font-semibold transition-colors cursor-pointer border-b-2 ${
              activeView === 'settings'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {member ? 'Member Settings' : 'Register / Alerts'}
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {activeView === 'feed' ? (
            <div className="space-y-4">
              {/* Filter Bar + Mark All Read */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'vip', label: 'VIP Wins' },
                      { id: 'matches', label: 'Matches' },
                    ] as { id: FeedFilter; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFilter(item.id)}
                      className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                        filter === item.id
                          ? item.id === 'vip'
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-emerald-500 text-slate-950'
                          : 'border border-slate-800 bg-[#131c31] text-slate-300 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-xs font-medium text-slate-400 hover:text-emerald-400 cursor-pointer whitespace-nowrap"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {/* Member Registration Prompt (compact) */}
              {!member && (
                <div className="rounded-xl border border-emerald-500/25 bg-[#131c31] p-4">
                  <p className="text-xs font-semibold text-white">
                    Save your alert preferences
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Register with Google to get automatic kickoff, HT/FT, and
                    VIP winning notifications across devices.
                  </p>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignIn}
                    className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer disabled:opacity-60"
                  >
                    <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{authBusy ? 'Signing in...' : 'Register with Google'}</span>
                  </button>
                </div>
              )}

              {/* Notifications List */}
              {filtered.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#131c31] p-8 text-center text-sm text-slate-400">
                  No alerts in this category yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {filtered.map((notif) => {
                    const meta = getTypeMeta(notif.type);
                    const Icon = meta.Icon;
                    const isUnread = !readIds.has(notif.id);
                    const isVipCard =
                      notif.type === 'vip-win' || notif.type === 'vip-promo';

                    return (
                      <article
                        key={notif.id}
                        onClick={() => isUnread && onMarkRead(notif.id)}
                        className={`rounded-xl border p-4 transition-colors cursor-pointer ${
                          isVipCard
                            ? isUnread
                              ? 'border-amber-500/50 bg-[#1a1816]'
                              : 'border-amber-500/25 bg-[#131c31]'
                            : isUnread
                              ? 'border-emerald-500/40 bg-[#131c31]'
                              : 'border-slate-800/80 bg-[#131c31]/70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1.5 font-semibold ${meta.colorClass}`}
                          >
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{meta.label}</span>
                            {isUnread && (
                              <span
                                aria-label="Unread"
                                className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400"
                              />
                            )}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-slate-500">
                            {formatRelativeTime(notif.createdAtMs)}
                          </span>
                        </div>

                        <h3 className="mt-1.5 text-sm font-semibold text-white">
                          {notif.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">
                          {notif.message}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-slate-400">
                            {notif.matchLabel ?? ''}
                          </span>

                          {notif.sector ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onMarkRead(notif.id);
                                onOpenVipSector(notif.sector!);
                                onClose();
                              }}
                              className="inline-flex min-h-[34px] items-center rounded-lg bg-amber-400 px-3 text-xs font-semibold text-slate-950 hover:bg-amber-300 cursor-pointer whitespace-nowrap"
                            >
                              {notif.ctaLabel ?? 'Unlock VIP'}
                            </button>
                          ) : (
                            (notif.type === 'fulltime' ||
                              notif.type === 'halftime' ||
                              notif.type === 'kickoff' ||
                              notif.type === 'lineup') && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onMarkRead(notif.id);
                                  onOpenLiveTab();
                                  onClose();
                                }}
                                className="inline-flex min-h-[34px] items-center rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                              >
                                View Live &amp; FT
                              </button>
                            )
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {!member ? (
                <div className="rounded-xl border border-emerald-500/30 bg-[#131c31] p-5 space-y-3">
                  <h3 className="font-display text-2xl font-bold text-white">
                    Create Your Free Account
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Register with Google to sync your notification preferences
                    and never miss a lineup drop, live HT/FT alert, or winning
                    VIP slip.
                  </p>
                  {authError && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-rose-400"
                    >
                      {authError}
                    </p>
                  )}
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignIn}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer disabled:opacity-60"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {authBusy ? 'Signing in...' : 'Register with Google'}
                    </span>
                  </button>
                </div>
              ) : (
                <>
                  {/* Signed-in Profile */}
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#131c31] p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      {member.photoURL ? (
                        <img
                          src={member.photoURL}
                          alt={member.displayName}
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 font-bold text-emerald-300 shrink-0">
                          {member.displayName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {member.displayName}
                        </p>
                        <p className="truncate text-xs text-slate-400">
                          {member.email}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onSignOut}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700 px-3 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer shrink-0"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>

                  {/* Notification Toggles */}
                  <div className="rounded-xl border border-slate-800 bg-[#131c31] divide-y divide-slate-800/80">
                    {(
                      [
                        {
                          key: 'notifyKickoff',
                          label: 'Kickoffs & Lineups',
                          desc: 'Alerts when games start and tactical lineups post',
                        },
                        {
                          key: 'notifyHalftimeFulltime',
                          label: 'Half-Time & Full-Time Scores',
                          desc: 'Live HT/FT whistles and verified match results',
                        },
                        {
                          key: 'notifyNewSelections',
                          label: 'New Bet Selections',
                          desc: 'Instant alert whenever Free or VIP tips drop',
                        },
                        {
                          key: 'notifyVipWins',
                          label: 'VIP Winning Selections & Offers',
                          desc: 'Winning slip celebrations and VIP unlock prompts',
                        },
                      ] as const
                    ).map((pref) => {
                      const enabled = member[pref.key];
                      return (
                        <div
                          key={pref.key}
                          className="flex items-center justify-between gap-3 px-4 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-100">
                              {pref.label}
                            </p>
                            <p className="text-xs text-slate-400">{pref.desc}</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={enabled}
                            onClick={() =>
                              onUpdatePrefs({ [pref.key]: !enabled })
                            }
                            className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer shrink-0 ${
                              enabled ? 'bg-emerald-500' : 'bg-slate-700'
                            }`}
                          >
                            <span
                              className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                                enabled ? 'translate-x-[22px]' : 'translate-x-0.5'
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}

                    {pushSupported && (
                      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-100">
                            Browser Pop-Up Alerts
                          </p>
                          <p className="text-xs text-slate-400">
                            Desktop &amp; mobile browser notifications while open
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={member.browserPushEnabled}
                          onClick={handleBrowserPushToggle}
                          className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer shrink-0 ${
                            member.browserPushEnabled
                              ? 'bg-emerald-500'
                              : 'bg-slate-700'
                          }`}
                        >
                          <span
                            className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                              member.browserPushEnabled
                                ? 'translate-x-[22px]'
                                : 'translate-x-0.5'
                            }`}
                          />
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
