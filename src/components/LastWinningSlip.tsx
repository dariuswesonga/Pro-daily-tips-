import { CheckCircle2, Trophy } from 'lucide-react';
import { WinningSlipRecord } from '../types';

interface LastWinningSlipProps {
  record: WinningSlipRecord;
  variant: 'free' | 'vip';
  titleOverride?: string;
  pinned?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}

export function LastWinningSlip({
  record,
  variant,
  titleOverride,
  pinned = false,
  actionLabel,
  onAction,
}: LastWinningSlipProps) {
  if (!record.items || record.items.length === 0) return null;

  const isVip = variant === 'vip';
  const totalOdds = record.items.reduce((acc, item) => acc * item.odds, 1);
  const heading =
    titleOverride ??
    (isVip ? 'Last VIP Winning Selection' : 'Last Free Winning Selection');

  return (
    <section
      aria-label={heading}
      className={`rounded-xl border bg-[#131c31] overflow-hidden ${
        isVip ? 'border-amber-500/35' : 'border-emerald-500/25'
      }`}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-5 py-4">
        <div className="min-w-0">
          <div
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              isVip ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            <Trophy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{heading}</span>
            {pinned && (
              <>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="font-medium text-slate-300">Pinned</span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            <span>{record.dateLabel}</span>
            <span aria-hidden="true" className="mx-1.5 text-slate-600">
              ·
            </span>
            <span className="font-mono tabular-nums">
              {record.items.length}{' '}
              {record.items.length === 1 ? 'leg' : 'legs'}
            </span>
            {record.bookingCode && (
              <>
                <span aria-hidden="true" className="mx-1.5 text-slate-600">
                  ·
                </span>
                <span className="font-mono tabular-nums text-slate-300">
                  {record.bookingCode}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="text-right shrink-0">
          <p className="text-[11px] font-medium text-slate-400">Total Odds</p>
          <p
            className={`font-mono text-2xl font-bold leading-tight tabular-nums ${
              isVip ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            {totalOdds.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Settled Winning Legs */}
      <ul className="divide-y divide-slate-800/70 px-5">
        {record.items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-3 py-3"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-100">
                {item.match}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                <span
                  className={`font-medium ${
                    isVip ? 'text-amber-300' : 'text-emerald-300'
                  }`}
                >
                  {item.pick}
                </span>
                {item.resultScore && (
                  <>
                    <span aria-hidden="true" className="mx-1.5 text-slate-600">
                      ·
                    </span>
                    <span className="font-mono tabular-nums text-slate-300">
                      {item.resultScore}
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="font-mono text-sm font-semibold tabular-nums text-slate-200">
                {item.odds.toFixed(2)}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Won</span>
              </span>
            </div>
          </li>
        ))}
      </ul>

      {/* Quiet Settled Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 bg-[#0b1120]/60 px-5 py-3 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ticket Settled · Won</span>
        </span>

        {actionLabel && onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex min-h-[34px] items-center rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-300 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          >
            {actionLabel}
          </button>
        ) : (
          <span className="font-mono font-semibold tabular-nums text-slate-300">
            {totalOdds.toFixed(2)} Odds
          </span>
        )}
      </div>
    </section>
  );
}
