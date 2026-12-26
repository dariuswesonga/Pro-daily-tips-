import { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  Play,
  RotateCcw,
  Square,
  Zap,
} from 'lucide-react';
import { LiveMatchStat, MatchPhase, VipSector } from '../types';

interface LiveMatchesViewProps {
  matches: LiveMatchStat[];
  simulationRunning: boolean;
  onToggleSimulation: () => void;
  onResetSimulation: () => void;
  onOpenVipSector: (sector: VipSector) => void;
}

type MatchFilter = 'all' | 'active' | 'ft';

function phaseBadge(phase: MatchPhase, minute: number): {
  label: string;
  className: string;
} {
  switch (phase) {
    case 'live':
      return {
        label: `LIVE · ${minute}'`,
        className: 'text-emerald-400',
      };
    case 'ht':
      return {
        label: 'HT · 45\'',
        className: 'text-sky-400',
      };
    case 'ft':
      return {
        label: 'FT',
        className: 'text-slate-300',
      };
    case 'lineups':
      return {
        label: 'Lineups',
        className: 'text-amber-400',
      };
    case 'upcoming':
    default:
      return {
        label: 'Upcoming',
        className: 'text-slate-400',
      };
  }
}

function StatRow({
  label,
  home,
  away,
  suffix = '',
}: {
  label: string;
  home: number;
  away: number;
  suffix?: string;
}) {
  const total = home + away || 1;
  const homePct = Math.round((home / total) * 100);
  const awayPct = 100 - homePct;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono font-semibold tabular-nums text-slate-200">
          {home}
          {suffix}
        </span>
        <span className="text-[11px] text-slate-400">{label}</span>
        <span className="font-mono font-semibold tabular-nums text-slate-200">
          {away}
          {suffix}
        </span>
      </div>
      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${homePct}%` }}
        />
        <div
          className="h-full bg-sky-500/80 transition-all duration-300"
          style={{ width: `${awayPct}%` }}
        />
      </div>
    </div>
  );
}

export function LiveMatchesView({
  matches,
  simulationRunning,
  onToggleSimulation,
  onResetSimulation,
  onOpenVipSector,
}: LiveMatchesViewProps) {
  const [filter, setFilter] = useState<MatchFilter>('all');

  const activeMatches = matches.filter((m) => m.phase !== 'ft');
  const ftMatches = matches.filter((m) => m.phase === 'ft');

  const liveCount = matches.filter(
    (m) => m.phase === 'live' || m.phase === 'ht'
  ).length;
  const vipLinkedCount = matches.filter((m) => m.isVipLinked).length;

  const visibleActive = filter === 'ft' ? [] : activeMatches;
  const visibleFt = filter === 'active' ? [] : ftMatches;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#131c31] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Live Stats &amp; Full-Time Center</span>
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-white">
              Matchday Tracker &amp; Results
            </h2>
            <p className="mt-1 max-w-xl text-sm text-slate-400">
              Track lineups, live match statistics, half-time &amp; verified
              full-time scores. Live updates pushed by admin sync automatically
              to registered members.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleSimulation}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                simulationRunning
                  ? 'border border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                  : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
              }`}
            >
              {simulationRunning ? (
                <>
                  <Square className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Stop Preview Sim</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Run Preview Sim</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onResetSimulation}
              aria-label="Reset preview simulation"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Honest transparency note */}
        <p className="mt-3 text-[11px] text-slate-400">
          {simulationRunning
            ? 'Preview simulation active — advancing upcoming fixture clocks & demo stats locally so you can test automatic kickoff, HT, and FT alerts. Dec 21–24 Full-Time scores below are verified.'
            : 'Dec 21–24 Full-Time scores are verified results. Live match updates broadcast automatically when updated by admin, or use "Run Preview Sim" to test live alerts locally.'}
        </p>

        {/* Summary Strip */}
        <div className="mt-4 grid grid-cols-3 divide-x divide-slate-800/90 rounded-xl border border-slate-800 bg-[#0b1120] py-3">
          <div className="px-4">
            <p className="text-xs text-slate-400">Live / HT</p>
            <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-emerald-400">
              {liveCount}
            </p>
          </div>
          <div className="px-4">
            <p className="text-xs text-slate-400">Full-Time</p>
            <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-slate-100">
              {ftMatches.length}
            </p>
          </div>
          <div className="px-4">
            <p className="text-xs text-slate-400">VIP Linked</p>
            <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-amber-400">
              {vipLinkedCount}
            </p>
          </div>
        </div>
      </section>

      {/* Filter Switch */}
      <div
        role="tablist"
        aria-label="Filter matches by phase"
        className="flex flex-wrap items-center gap-2"
      >
        {(
          [
            { id: 'all', label: `All (${matches.length})` },
            { id: 'active', label: `Today & Live (${activeMatches.length})` },
            { id: 'ft', label: `Full-Time (${ftMatches.length})` },
          ] as { id: MatchFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            onClick={() => setFilter(tab.id)}
            className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              filter === tab.id
                ? 'bg-emerald-500 text-slate-950'
                : 'border border-slate-800 bg-[#131c31] text-slate-300 hover:border-slate-700 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Today & Live Matches */}
      {visibleActive.length > 0 && (
        <section aria-label="Today and live matches" className="space-y-3.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h3 className="inline-flex items-center gap-1.5 font-display text-2xl font-bold tracking-wide text-slate-100">
              <Zap className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>Today &amp; Live Tracker</span>
            </h3>
            <span className="text-xs text-slate-400">
              {simulationRunning ? 'Preview Sim' : 'Auto Updates'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleActive.map((m) => {
              const badge = phaseBadge(m.phase, m.minute);
              const showStats =
                m.phase === 'live' ||
                m.phase === 'ht' ||
                m.homeShots > 0 ||
                m.awayShots > 0 ||
                m.homeCorners > 0 ||
                m.awayCorners > 0;

              return (
                <article
                  key={m.id}
                  className="rounded-xl border border-slate-800/90 bg-[#131c31] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-slate-400">
                      {m.country ? `${m.country} · ` : ''}
                      {m.league}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-mono font-semibold tabular-nums shrink-0 ${badge.className}`}
                    >
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{badge.label}</span>
                    </span>
                  </div>

                  {/* Scoreline */}
                  <div className="flex items-center justify-between gap-3">
                    <p className="min-w-0 flex-1 truncate text-sm font-semibold text-white">
                      {m.homeTeam}
                    </p>
                    <div className="rounded-lg border border-slate-700/80 bg-[#0b1120] px-3.5 py-1.5 text-center shrink-0">
                      <p className="font-mono text-xl font-bold tabular-nums text-white">
                        {m.phase === 'upcoming' || m.phase === 'lineups'
                          ? '-- – --'
                          : `${m.homeScore} – ${m.awayScore}`}
                      </p>
                      <p className="text-[10px] font-mono text-slate-400">
                        {m.htScore ?? m.kickoffLabel}
                      </p>
                    </div>
                    <p className="min-w-0 flex-1 truncate text-right text-sm font-semibold text-white">
                      {m.awayTeam}
                    </p>
                  </div>

                  {/* Stats Bars */}
                  {showStats && (
                    <div className="space-y-2.5 border-t border-slate-800/80 pt-3.5">
                      <StatRow
                        label="Possession"
                        home={m.homePossession}
                        away={m.awayPossession}
                        suffix="%"
                      />
                      <StatRow
                        label="Shots (On Target)"
                        home={m.homeShots}
                        away={m.awayShots}
                      />
                      <StatRow
                        label="Corners"
                        home={m.homeCorners}
                        away={m.awayCorners}
                      />
                      <StatRow
                        label="Yellow Cards"
                        home={m.homeYellowCards}
                        away={m.awayYellowCards}
                      />
                    </div>
                  )}

                  {/* Lineup / Link Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs">
                    <p className="min-w-0 flex-1 text-slate-400">
                      {m.lineupNote ?? m.kickoffLabel}
                    </p>
                    <div className="flex items-center gap-3 shrink-0">
                      <a
                        href={`https://www.sofascore.com/search?q=${encodeURIComponent(
                          `${m.homeTeam} ${m.awayTeam}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[32px] items-center gap-1 font-semibold text-sky-400 hover:text-sky-300"
                      >
                        <span>Live Score</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                      {m.isVipLinked && (
                        <button
                          type="button"
                          onClick={() => onOpenVipSector('accumulator')}
                          className="inline-flex min-h-[32px] items-center gap-1 font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
                        >
                          <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>VIP Pick</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Full-Time Results */}
      {visibleFt.length > 0 && (
        <section aria-label="Full-time football results" className="space-y-3.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h3 className="inline-flex items-center gap-1.5 font-display text-2xl font-bold tracking-wide text-slate-100">
              <CheckCircle2
                className="h-4 w-4 text-emerald-400"
                aria-hidden="true"
              />
              <span>Full-Time Results</span>
            </h3>
            <span className="text-xs text-slate-400">Verified Dec 21–24</span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleFt.map((m) => (
              <article
                key={m.id}
                className="rounded-xl border border-slate-800/90 bg-[#131c31] p-5 space-y-4"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-slate-400">
                    {m.country ? `${m.country} · ` : ''}
                    {m.league}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-emerald-400 shrink-0">
                    {m.kickoffLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0 flex-1 truncate text-sm font-semibold text-white">
                    {m.homeTeam}
                  </p>
                  <div className="rounded-lg border border-slate-700/80 bg-[#0b1120] px-3.5 py-1.5 text-center shrink-0">
                    <p className="font-mono text-xl font-bold tabular-nums text-white">
                      {m.homeScore} – {m.awayScore}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400">
                      {m.htScore ?? 'FT'}
                    </p>
                  </div>
                  <p className="min-w-0 flex-1 truncate text-right text-sm font-semibold text-white">
                    {m.awayTeam}
                  </p>
                </div>

                <div className="space-y-2.5 border-t border-slate-800/80 pt-3.5">
                  <StatRow
                    label="Possession"
                    home={m.homePossession}
                    away={m.awayPossession}
                    suffix="%"
                  />
                  <StatRow
                    label="Shots on Target"
                    home={m.homeShotsOnTarget}
                    away={m.awayShotsOnTarget}
                  />
                  <StatRow
                    label="Corners"
                    home={m.homeCorners}
                    away={m.awayCorners}
                  />
                  {(m.homeYellowCards > 0 || m.awayYellowCards > 0) && (
                    <StatRow
                      label="Yellow Cards"
                      home={m.homeYellowCards}
                      away={m.awayYellowCards}
                    />
                  )}
                </div>

                {m.lineupNote && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs">
                    <p
                      className={`min-w-0 flex-1 ${
                        /LOST/i.test(m.lineupNote) ||
                        /pending/i.test(m.lineupNote)
                          ? 'text-slate-300'
                          : 'text-emerald-300'
                      }`}
                    >
                      {m.lineupNote}
                    </p>
                    <div className="flex items-center gap-3 shrink-0">
                      <a
                        href={`https://www.sofascore.com/search?q=${encodeURIComponent(
                          `${m.homeTeam} ${m.awayTeam}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[32px] items-center gap-1 font-semibold text-sky-400 hover:text-sky-300"
                      >
                        <span>Match Stats</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                      {m.isVipLinked && (
                        <button
                          type="button"
                          onClick={() => onOpenVipSector('accumulator')}
                          className="inline-flex min-h-[32px] items-center gap-1 font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
                        >
                          <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Get Today&apos;s VIP</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
