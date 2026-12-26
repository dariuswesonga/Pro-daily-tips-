import { useState } from 'react';
import { CheckCircle2, Trophy } from 'lucide-react';
import { VipSector, WinningSlipRecord } from '../types';
import { LastWinningSlip } from './LastWinningSlip';

interface PinnedVipWinsStripProps {
  lastVipWin: WinningSlipRecord;
  lastCorrectScoreWin: WinningSlipRecord;
  lastCornersBookingsWin: WinningSlipRecord;
  onOpenVipSector: (sector: VipSector) => void;
}

const PINNED_META: {
  id: VipSector;
  shortLabel: string;
  fullTitle: string;
  actionLabel: string;
}[] = [
  {
    id: 'accumulator',
    shortLabel: '100+ Odds',
    fullTitle: 'Last VIP Winning Selection',
    actionLabel: 'Unlock 100+ Odds',
  },
  {
    id: 'correct-score',
    shortLabel: 'Correct Score',
    fullTitle: 'Last Correct Score Winning Selection',
    actionLabel: 'Unlock Correct Score',
  },
  {
    id: 'corners-bookings',
    shortLabel: 'Corners & Bookings',
    fullTitle: 'Last Corners & Bookings Winning Selection',
    actionLabel: 'Unlock Corners & Bookings',
  },
];

function computeTotalOdds(record: WinningSlipRecord): number {
  if (!record.items || record.items.length === 0) return 0;
  return record.items.reduce((acc, item) => acc * item.odds, 1);
}

export function PinnedVipWinsStrip({
  lastVipWin,
  lastCorrectScoreWin,
  lastCornersBookingsWin,
  onOpenVipSector,
}: PinnedVipWinsStripProps) {
  const [selectedSector, setSelectedSector] =
    useState<VipSector>('accumulator');

  const recordBySector: Record<VipSector, WinningSlipRecord> = {
    accumulator: lastVipWin,
    'correct-score': lastCorrectScoreWin,
    'corners-bookings': lastCornersBookingsWin,
  };

  const activeMeta =
    PINNED_META.find((m) => m.id === selectedSector) ?? PINNED_META[0];
  const activeRecord = recordBySector[selectedSector];

  const hasAny = PINNED_META.some(
    (m) => recordBySector[m.id].items && recordBySector[m.id].items.length > 0
  );
  if (!hasAny) return null;

  return (
    <section
      aria-label="Pinned VIP last winning selections"
      className="space-y-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
        <div className="inline-flex items-center gap-1.5 text-amber-400">
          <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold tracking-wide text-slate-100">
            Pinned VIP Last Winning Selections
          </h2>
        </div>
        <span className="text-xs font-medium text-slate-400">
          All 3 VIP sectors · Won
        </span>
      </div>

      {/* Compact 3-sector summary strip showing every sector's last win at a glance */}
      <div
        role="tablist"
        aria-label="Choose pinned VIP winning sector"
        className="grid grid-cols-1 gap-2 sm:grid-cols-3"
      >
        {PINNED_META.map((meta) => {
          const record = recordBySector[meta.id];
          const odds = computeTotalOdds(record);
          const isSelected = meta.id === selectedSector;
          const legCount = record.items?.length ?? 0;

          return (
            <button
              key={meta.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedSector(meta.id)}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:flex-col sm:items-start sm:gap-1 ${
                isSelected
                  ? 'border-amber-400/60 bg-amber-400/10'
                  : 'border-slate-800/90 bg-[#131c31] hover:border-slate-700'
              }`}
            >
              <div className="min-w-0">
                <p
                  className={`truncate text-xs font-semibold ${
                    isSelected ? 'text-amber-300' : 'text-slate-200'
                  }`}
                >
                  {meta.shortLabel}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                  <CheckCircle2
                    className="h-3 w-3 text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono tabular-nums">
                    {legCount} {legCount === 1 ? 'leg' : 'legs'}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>Won</span>
                </p>
              </div>
              <p
                className={`font-mono text-lg font-bold leading-tight tabular-nums shrink-0 ${
                  isSelected ? 'text-amber-400' : 'text-slate-100'
                }`}
              >
                {odds.toLocaleString('en-KE', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </button>
          );
        })}
      </div>

      {/* Expanded settled slip for the selected pinned sector */}
      <LastWinningSlip
        record={activeRecord}
        variant="vip"
        titleOverride={activeMeta.fullTitle}
        pinned
        actionLabel={activeMeta.actionLabel}
        onAction={() => onOpenVipSector(activeMeta.id)}
      />
    </section>
  );
}
