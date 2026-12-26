import { Check, Plus, XCircle } from 'lucide-react';
import { MatchTip } from '../types';

interface MatchCardProps {
  tip: MatchTip;
  inSlip: boolean;
  onToggleSlip: (id: string) => void;
}

export function MatchCard({ tip, inSlip, onToggleSlip }: MatchCardProps) {
  const isVip = tip.tier === 'vip';

  const statusMeta =
    tip.status === 'won'
      ? { label: 'Won', className: 'text-emerald-400', Icon: Check }
      : tip.status === 'lost'
        ? { label: 'Lost', className: 'text-rose-400', Icon: XCircle }
        : null;

  return (
    <article className="group rounded-xl border border-slate-800/90 bg-[#131c31] p-4 sm:p-5 transition-colors duration-150 hover:border-slate-700">
      {/* Unboxed zero-pill metadata line */}
      <div className="mb-2.5 flex items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2 min-w-0 truncate">
          <span className="truncate font-medium text-slate-300">{tip.league}</span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="font-mono tabular-nums shrink-0">{tip.time}</span>
          {statusMeta && (
            <>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span
                className={`inline-flex items-center gap-1 font-medium shrink-0 ${statusMeta.className}`}
              >
                <statusMeta.Icon className="h-3 w-3" aria-hidden="true" />
                {statusMeta.label}
              </span>
            </>
          )}
        </div>

        <span
          className={`text-xs font-medium shrink-0 ${
            isVip ? 'text-amber-400' : 'text-slate-500'
          }`}
        >
          {isVip ? 'VIP' : 'Free'}
        </span>
      </div>

      {/* Matchup headline */}
      <h3 className="text-lg font-semibold tracking-tight text-slate-100 sm:text-xl">
        {tip.match}
      </h3>

      {tip.note && (
        <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
          {tip.note}
        </p>
      )}

      {/* Divider + Actionable Pick & Odds row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3.5">
        <div className="flex flex-col">
          <span className="text-xs text-slate-500">Pick</span>
          <span
            className={`text-sm font-semibold sm:text-[15px] ${
              isVip ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            {tip.tip}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="font-mono text-lg font-semibold tabular-nums text-slate-100">
            {tip.odds.toFixed(2)}
          </span>

          <button
            type="button"
            onClick={() => onToggleSlip(tip.id)}
            aria-pressed={inSlip}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              inSlip
                ? isVip
                  ? 'bg-amber-400/15 text-amber-300 border border-amber-400/40 hover:bg-amber-400/20'
                  : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/20'
                : 'bg-slate-800 text-slate-200 border border-slate-700/80 hover:bg-slate-700 hover:text-white'
            }`}
          >
            {inSlip ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>In Slip</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
