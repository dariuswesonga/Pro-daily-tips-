import { FormEvent, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { WinningSlipRecord } from '../types';

type WinningTarget = 'free' | 'vip' | 'correct-score' | 'corners-bookings';

interface WinningSlipEditorProps {
  lastFreeWin: WinningSlipRecord;
  lastVipWin: WinningSlipRecord;
  lastCorrectScoreWin: WinningSlipRecord;
  lastCornersBookingsWin: WinningSlipRecord;
  onUpdateFreeWin: (record: WinningSlipRecord) => void;
  onUpdateVipWin: (record: WinningSlipRecord) => void;
  onUpdateCorrectScoreWin: (record: WinningSlipRecord) => void;
  onUpdateCornersBookingsWin: (record: WinningSlipRecord) => void;
}

const TABS: { id: WinningTarget; label: string; isVip: boolean }[] = [
  { id: 'vip', label: 'VIP 100+', isVip: true },
  { id: 'correct-score', label: 'Correct Score', isVip: true },
  { id: 'corners-bookings', label: 'Corners & Bookings', isVip: true },
  { id: 'free', label: 'Free Win', isVip: false },
];

export function WinningSlipEditor({
  lastFreeWin,
  lastVipWin,
  lastCorrectScoreWin,
  lastCornersBookingsWin,
  onUpdateFreeWin,
  onUpdateVipWin,
  onUpdateCorrectScoreWin,
  onUpdateCornersBookingsWin,
}: WinningSlipEditorProps) {
  const [target, setTarget] = useState<WinningTarget>('vip');
  const [match, setMatch] = useState('');
  const [pick, setPick] = useState('');
  const [resultScore, setResultScore] = useState('');
  const [odds, setOdds] = useState('');
  const [error, setError] = useState('');

  const isVipTarget = target !== 'free';

  const activeRecord =
    target === 'free'
      ? lastFreeWin
      : target === 'correct-score'
        ? lastCorrectScoreWin
        : target === 'corners-bookings'
          ? lastCornersBookingsWin
          : lastVipWin;

  const saveRecord =
    target === 'free'
      ? onUpdateFreeWin
      : target === 'correct-score'
        ? onUpdateCorrectScoreWin
        : target === 'corners-bookings'
          ? onUpdateCornersBookingsWin
          : onUpdateVipWin;

  const totalOdds =
    activeRecord.items.length > 0
      ? activeRecord.items.reduce((acc, item) => acc * item.odds, 1)
      : 0;

  const handleAddLeg = (e: FormEvent) => {
    e.preventDefault();
    const parsedOdds = parseFloat(odds);
    if (!match.trim() || !pick.trim()) {
      setError('Enter both match fixture and winning pick.');
      return;
    }
    if (!Number.isFinite(parsedOdds) || parsedOdds < 1.01) {
      setError('Odds must be 1.01 or higher.');
      return;
    }
    setError('');
    saveRecord({
      ...activeRecord,
      items: [
        ...activeRecord.items,
        {
          id: `${target}-win-${Date.now()}`,
          match: match.trim(),
          pick: pick.trim(),
          resultScore: resultScore.trim(),
          odds: Math.round(parsedOdds * 100) / 100,
        },
      ],
    });
    setMatch('');
    setPick('');
    setResultScore('');
    setOdds('');
  };

  const handleRemoveLeg = (id: string) => {
    saveRecord({
      ...activeRecord,
      items: activeRecord.items.filter((item) => item.id !== id),
    });
  };

  return (
    <section className="rounded-xl border border-slate-800/90 bg-[#131c31] p-5 sm:p-6 space-y-5">
      <div className="space-y-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-wide text-slate-100">
            Last Winning Selections
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Edit previous winning slips for Free Tips and all 3 VIP sectors.
          </p>
        </div>

        {/* Toggle between all 4 winning slip records */}
        <div
          role="tablist"
          aria-label="Choose winning slip to edit"
          className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#0b1120] p-1 border border-slate-800 w-fit"
        >
          {TABS.map((tab) => {
            const selected = target === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setTarget(tab.id);
                  setError('');
                }}
                className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selected
                    ? tab.isVip
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Date & Booking Code Meta */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="win-date-label"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            Date / Round Label
          </label>
          <input
            id="win-date-label"
            type="text"
            value={activeRecord.dateLabel}
            onChange={(e) =>
              saveRecord({ ...activeRecord, dateLabel: e.target.value })
            }
            placeholder="Yesterday · Dec 21–22, 2026"
            className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="win-booking-code"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            Winning Ticket Code
          </label>
          <input
            id="win-booking-code"
            type="text"
            value={activeRecord.bookingCode}
            onChange={(e) =>
              saveRecord({ ...activeRecord, bookingCode: e.target.value })
            }
            placeholder={isVipTarget ? 'VIP-61840' : 'BET-78310'}
            className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Existing Legs */}
      <div className="rounded-lg border border-slate-800 bg-[#0b1120] px-4 py-2">
        <div className="flex items-center justify-between border-b border-slate-800/80 py-2 text-xs text-slate-400">
          <span>
            {activeRecord.items.length}{' '}
            {activeRecord.items.length === 1 ? 'leg' : 'legs'}
          </span>
          <span>
            Total:{' '}
            <strong
              className={`font-mono tabular-nums ${
                isVipTarget ? 'text-amber-400' : 'text-emerald-400'
              }`}
            >
              {totalOdds.toFixed(2)}
            </strong>
          </span>
        </div>

        <ul className="divide-y divide-slate-800/70">
          {activeRecord.items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-100">
                  {item.match}
                </p>
                <p className="text-xs text-slate-400">
                  {item.pick}
                  {item.resultScore && ` · ${item.resultScore}`}
                  <span className="ml-2 font-mono font-semibold tabular-nums text-slate-200">
                    ({item.odds.toFixed(2)})
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveLeg(item.id)}
                aria-label={`Remove ${item.match}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
          {activeRecord.items.length === 0 && (
            <li className="py-4 text-center text-xs text-slate-500">
              No winning legs added yet. Add one below.
            </li>
          )}
        </ul>
      </div>

      {/* Add Leg Form */}
      <form
        onSubmit={handleAddLeg}
        className="grid grid-cols-1 gap-3 border-t border-slate-800/80 pt-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_100px_86px_auto] lg:items-end"
      >
        <div>
          <label
            htmlFor="win-match"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Match
          </label>
          <input
            id="win-match"
            type="text"
            value={match}
            onChange={(e) => setMatch(e.target.value)}
            placeholder="Chelsea vs Aston Villa"
            className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="win-pick"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Pick
          </label>
          <input
            id="win-pick"
            type="text"
            value={pick}
            onChange={(e) => setPick(e.target.value)}
            placeholder={
              target === 'correct-score'
                ? 'Correct Score: 2–1'
                : target === 'corners-bookings'
                  ? 'Over 9.5 Corners'
                  : 'Home Win (1)'
            }
            className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="win-score"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Result
          </label>
          <input
            id="win-score"
            type="text"
            value={resultScore}
            onChange={(e) => setResultScore(e.target.value)}
            placeholder={
              target === 'corners-bookings' ? '11 Corners' : 'FT 2–1'
            }
            className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-xs tabular-nums text-slate-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="win-odds"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Odds
          </label>
          <input
            id="win-odds"
            type="number"
            step="0.01"
            min="1.01"
            inputMode="decimal"
            value={odds}
            onChange={(e) => setOdds(e.target.value)}
            placeholder="2.10"
            className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 font-mono text-sm tabular-nums text-slate-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            isVipTarget
              ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
              : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
          }`}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add</span>
        </button>

        {error && (
          <p
            role="alert"
            className="text-xs font-medium text-rose-400 sm:col-span-2 lg:col-span-5"
          >
            {error}
          </p>
        )}
      </form>
    </section>
  );
}
