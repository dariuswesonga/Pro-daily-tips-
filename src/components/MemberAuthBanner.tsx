import { Bell, CheckCircle2, Crown, LogIn, X } from 'lucide-react';

interface MemberAuthBannerProps {
  busy: boolean;
  error: string;
  onSignIn: () => void;
  onDismiss: () => void;
}

export function MemberAuthBanner({
  busy,
  error,
  onSignIn,
  onDismiss,
}: MemberAuthBannerProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-welcome-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-emerald-500/30 bg-[#131c31] shadow-2xl">
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Continue as guest"
          className="absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="p-6 sm:p-7">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <Bell className="h-4 w-4" aria-hidden="true" />
            <span>Free Member Alerts</span>
          </div>

          <h2
            id="member-welcome-title"
            className="mt-2 font-display text-3xl font-bold leading-tight text-white"
          >
            Register for Instant Match &amp; VIP Alerts
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Sign in once with Google to save your alert preferences and receive
            automatic updates the moment matches kick off or winning VIP slips
            land.
          </p>

          <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span>Kickoff reminders &amp; lineup previews before games start</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span>Live stats, half-time &amp; full-time score alerts</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span>New daily Free &amp; VIP bet selection notifications</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Crown
                className="mt-0.5 h-4 w-4 text-amber-400 shrink-0"
                aria-hidden="true"
              />
              <span>
                VIP winning alerts across 100+ Odds, Correct Score &amp; Corners
              </span>
            </li>
          </ul>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300"
            >
              {error}
            </p>
          )}

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={onSignIn}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 text-sm font-semibold text-slate-950 transition-all duration-150 hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{busy ? 'Signing in...' : 'Register with Google'}</span>
            </button>

            <button
              type="button"
              onClick={onDismiss}
              className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-slate-700/80 px-4 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              Continue as Guest
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
