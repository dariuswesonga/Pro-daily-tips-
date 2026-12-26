import { BookOpen, Check, Clock, XCircle } from 'lucide-react';
import { MatchTip } from '../types';

interface MatchAnalysisSectionProps {
  freeTips: MatchTip[];
}

const MATCH_PREVIEWS: Record<string, string> = {
  'tip-eng-avl-lee':
    'Aston Villa head into this Boxing Day fixture with real momentum after securing a disciplined 2–0 away victory against Chelsea earlier in the week. Leeds United often struggle to contain sharp transitional attacks on the road, especially against well-drilled Premier League midfields. Backing Home Win (1) at 1.62 reflects Villa’s stronger recent form, home-ground advantage, and cleaner defensive structure.',
  'tip-egy-itt-zed':
    'Al-Ittihad Alexandria and ZED FC arrived at Round 12 as two well-organized Egyptian Premier League sides known for tight mid-blocks and patient buildup play. Both clubs historically trade limited high-quality chances in Alexandria, pointing toward a low-scoring contest decided by late moments. Under 2.5 Goals was selected for value against that cagey profile, and the tip landed as Al-Ittihad won 2–0 after a goalless first half.',
  'tip-egy-cer-ahl':
    'Al Ahly FC carried superior squad depth and higher shot volume into their Christmas Eve trip to Ceramica Cleopatra, making them the consensus favorite on paper. Ceramica Cleopatra responded aggressively by capitalizing on early defensive lapses to build a 2–0 halftime cushion before Al Ahly fought back with two second-half goals from Achraf Bencharki. Away Win (2) was chosen for Al Ahly’s overall quality edge and dominance on the ball, though the match finished 2–2 in a high-intensity draw.',
  'tip-mar-raj-wyd':
    'The Casablanca Derby between Raja Club Athletic and Wydad AC consistently brings ferocious pace, wide attacking outlets, and fierce midfield pressure at Stade Mohammed V. Both rivals entered with enough forward quality to break through derby nerves and punish transitions at either end. BTTS (GG) was chosen over a straight result to capture that two-way threat, and both teams delivered in a 2–2 draw.',
};

function buildFallbackPreview(tip: MatchTip): string {
  const outcomeSentence =
    tip.status === 'won'
      ? `The ${tip.tip} selection at ${tip.odds.toFixed(2)} odds successfully landed once the match settled.`
      : tip.status === 'lost'
        ? `Although ${tip.tip} at ${tip.odds.toFixed(2)} odds was selected based on pre-match balance, football variance saw this pick miss at full-time.`
        : `Selecting ${tip.tip} at ${tip.odds.toFixed(2)} odds targets the strongest value angle available ahead of kickoff (${tip.time}).`;

  const noteSentence = tip.note?.trim()
    ? tip.note.trim().endsWith('.')
      ? tip.note.trim()
      : `${tip.note.trim()}.`
    : `Both sides come into this fixture with key points at stake, making discipline and early momentum decisive factors.`;

  return `${tip.match} headlines our ${tip.league} selection board for the current matchday slate. ${noteSentence} ${outcomeSentence}`;
}

export function MatchAnalysisSection({ freeTips }: MatchAnalysisSectionProps) {
  if (freeTips.length === 0) return null;

  // Show upcoming matches first (e.g., Aston Villa vs Leeds United), followed by settled Dec 24 results.
  const orderedTips = [...freeTips].sort((a, b) => {
    const aPending = a.status === 'pending' ? 0 : 1;
    const bPending = b.status === 'pending' ? 0 : 1;
    return aPending - bPending;
  });

  return (
    <section
      aria-labelledby="match-analysis-heading"
      className="mt-10 border-t border-slate-800/80 pt-8"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2 px-0.5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pre-Match &amp; Tactical Previews</span>
          </p>
          <p
            id="match-analysis-heading"
            className="mt-1 font-display text-2xl font-bold tracking-wide text-slate-100 sm:text-3xl"
          >
            Today&apos;s Match Analysis &amp; Predictions
          </p>
        </div>
        <span className="text-xs text-slate-400">
          Free Selection · Not guaranteed win
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {orderedTips.map((tip) => {
          const preview = MATCH_PREVIEWS[tip.id] ?? buildFallbackPreview(tip);
          const statusMeta =
            tip.status === 'won'
              ? { label: 'Won', className: 'text-emerald-400', Icon: Check }
              : tip.status === 'lost'
                ? { label: 'Lost', className: 'text-rose-400', Icon: XCircle }
                : { label: 'Upcoming', className: 'text-slate-400', Icon: Clock };

          return (
            <article
              key={tip.id}
              className="rounded-xl border border-slate-800/90 bg-[#131c31] p-5 transition-colors duration-150 hover:border-slate-700"
            >
              <div className="mb-2 flex items-center justify-between gap-3 text-xs text-slate-400">
                <span className="truncate font-medium text-slate-300">
                  {tip.league}
                </span>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 font-mono font-semibold tabular-nums ${statusMeta.className}`}
                >
                  <statusMeta.Icon className="h-3 w-3" aria-hidden="true" />
                  <span>{statusMeta.label}</span>
                </span>
              </div>

              <h2 className="font-display text-xl font-bold leading-snug tracking-wide text-white sm:text-[22px]">
                {tip.match} Prediction &amp; Tips
              </h2>

              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                {preview}
              </p>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-800/80 pt-3 text-xs">
                <span className="text-slate-400">
                  Tip:{' '}
                  <strong className="font-semibold text-emerald-400">
                    {tip.tip}
                  </strong>
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-100">
                  {tip.odds.toFixed(2)} · {tip.time}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
