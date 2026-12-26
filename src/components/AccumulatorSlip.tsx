import { Check, Copy, Share2, Trash2, X } from 'lucide-react';
import { CURRENCIES } from '../data/defaults';
import { AppSettings, CurrencySymbol, MatchTip } from '../types';

interface AccumulatorSlipProps {
  selectedTips: MatchTip[];
  settings: AppSettings;
  stake: number;
  copiedCode: boolean;
  copiedSlip: boolean;
  onStakeChange: (stake: number) => void;
  onCurrencyChange: (currency: CurrencySymbol) => void;
  onRemoveTip: (id: string) => void;
  onClearSlip: () => void;
  onCopyCode: () => void;
  onCopySlipText: () => void;
  onSelectAllFree: () => void;
}

export function AccumulatorSlip({
  selectedTips,
  settings,
  stake,
  copiedCode,
  copiedSlip,
  onStakeChange,
  onCurrencyChange,
  onRemoveTip,
  onClearSlip,
  onCopyCode,
  onCopySlipText,
  onSelectAllFree,
}: AccumulatorSlipProps) {
  const totalOdds =
    selectedTips.length > 0
      ? selectedTips.reduce((acc, item) => acc * item.odds, 1)
      : 0;

  const safeStake = Number.isFinite(stake) && stake > 0 ? stake : 0;
  const potentialReturn = safeStake * totalOdds;

  return (
    <section
      aria-label="Accumulator slip"
      className="rounded-xl border border-slate-800/90 bg-[#131c31] overflow-hidden"
    >
      {/* Slip Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
        <div>
          <h2 className="font-display text-xl font-bold tracking-wide text-slate-100">
            Accumulator Slip
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            {selectedTips.length === 0
              ? 'No selections added'
              : `${selectedTips.length} ${
                  selectedTips.length === 1 ? 'selection' : 'selections'
                } · ${settings.bookmakerName}`}
          </p>
        </div>

        {selectedTips.length > 0 && (
          <button
            type="button"
            onClick={onClearSlip}
            aria-label="Clear slip"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-rose-400 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Selections List */}
      <div className="px-5 py-4">
        {selectedTips.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-slate-400">
              Tap Add on any daily match to build your accumulator and calculate
              total odds.
            </p>
            <button
              type="button"
              onClick={onSelectAllFree}
              className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Load All Free Tips
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-800/80">
            {selectedTips.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-100">
                    {item.match}
                  </p>
                  <p className="mt-0.5 text-xs text-emerald-400">
                    {item.tip}
                    <span aria-hidden="true" className="mx-1.5 text-slate-600">
                      ·
                    </span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {item.time}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-sm font-semibold tabular-nums text-slate-100">
                    {item.odds.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveTip(item.id)}
                    aria-label={`Remove ${item.match} from slip`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-800 hover:text-slate-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Calculator & Booking Code Footer */}
      <div className="border-t border-slate-800/80 bg-[#0f172a]/70 px-5 py-4 space-y-4">
        {/* Stake Input */}
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="slip-stake"
            className="text-xs font-medium text-slate-400 shrink-0"
          >
            Stake
          </label>
          <div className="flex items-center gap-2">
            <select
              aria-label="Currency"
              value={settings.currency}
              onChange={(e) =>
                onCurrencyChange(e.target.value as CurrencySymbol)
              }
              className="h-9 rounded-lg border border-slate-700 bg-slate-900 px-2 text-xs font-semibold text-slate-200 focus:border-emerald-500 focus:outline-none"
            >
              {CURRENCIES.map((symbol) => (
                <option key={symbol} value={symbol}>
                  {symbol}
                </option>
              ))}
            </select>
            <input
              id="slip-stake"
              type="number"
              min="1"
              step="1"
              inputMode="decimal"
              value={stake === 0 ? '' : stake}
              onChange={(e) => {
                const parsed = parseFloat(e.target.value);
                onStakeChange(Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
              }}
              placeholder="20"
              className="h-9 w-24 rounded-lg border border-slate-700 bg-slate-900 px-3 text-right font-mono text-sm font-semibold tabular-nums text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Summary Numbers */}
        <div className="space-y-2 border-t border-slate-800/80 pt-3">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-slate-400">Total Odds</span>
            <span className="font-mono text-lg font-bold tabular-nums text-slate-100">
              {totalOdds.toFixed(2)}
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-slate-400">Potential Return</span>
            <span className="font-mono text-xl font-bold tabular-nums text-emerald-400">
              {settings.currency}{' '}
              {potentialReturn.toLocaleString('en-KE', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>

        {/* Booking Code Copy Box */}
        <div className="rounded-lg border border-dashed border-emerald-500/40 bg-emerald-500/5 p-3.5 text-center">
          <p className="text-xs text-slate-400">Booking Code</p>
          <p className="mt-1 font-mono text-lg font-bold tracking-wider tabular-nums text-slate-100">
            {settings.bookingCode}
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <button
              type="button"
              onClick={onCopyCode}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-all duration-150 hover:bg-emerald-400 active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              {copiedCode ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Code Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Code</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onCopySlipText}
              disabled={selectedTips.length === 0}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-100 transition-all duration-150 hover:bg-slate-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              {copiedSlip ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Copied Text</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Share Slip</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
