import { FormEvent, useState } from 'react';
import { Bell, LogIn, Radio, Send } from 'lucide-react';
import { isBootstrappedAdmin } from '../lib/firebase';
import {
  broadcastNotificationCloud,
  upsertLiveMatchCloud,
} from '../lib/cloudSync';
import {
  LiveMatchStat,
  MatchPhase,
  MemberProfile,
  NotificationType,
  VipSector,
} from '../types';

interface AdminBroadcastPanelProps {
  member: MemberProfile | null;
  liveMatches: LiveMatchStat[];
  onSignIn: () => void;
  onNotifyLocal: (msg: string) => void;
}

export function AdminBroadcastPanel({
  member,
  liveMatches,
  onSignIn,
  onNotifyLocal,
}: AdminBroadcastPanelProps) {
  const isAdmin = isBootstrappedAdmin();

  // Notification Broadcast Form
  const [notifType, setNotifType] = useState<NotificationType>('vip-win');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [matchLabel, setMatchLabel] = useState('');
  const [sector, setSector] = useState<VipSector | ''>('accumulator');
  const [sending, setSending] = useState(false);

  // Live Score Update Form
  const [selectedMatchId, setSelectedMatchId] = useState(
    liveMatches[0]?.id ?? ''
  );
  const selectedMatch = liveMatches.find((m) => m.id === selectedMatchId);
  const [phase, setPhase] = useState<MatchPhase>(selectedMatch?.phase ?? 'live');
  const [minute, setMinute] = useState(String(selectedMatch?.minute ?? 0));
  const [homeScore, setHomeScore] = useState(
    String(selectedMatch?.homeScore ?? 0)
  );
  const [awayScore, setAwayScore] = useState(
    String(selectedMatch?.awayScore ?? 0)
  );
  const [htScore, setHtScore] = useState(selectedMatch?.htScore ?? '');
  const [homePoss, setHomePoss] = useState(
    String(selectedMatch?.homePossession ?? 50)
  );
  const [homeShots, setHomeShots] = useState(
    String(selectedMatch?.homeShots ?? 0)
  );
  const [awayShots, setAwayShots] = useState(
    String(selectedMatch?.awayShots ?? 0)
  );
  const [homeCorners, setHomeCorners] = useState(
    String(selectedMatch?.homeCorners ?? 0)
  );
  const [awayCorners, setAwayCorners] = useState(
    String(selectedMatch?.awayCorners ?? 0)
  );
  const [homeYellow, setHomeYellow] = useState(
    String(selectedMatch?.homeYellowCards ?? 0)
  );
  const [awayYellow, setAwayYellow] = useState(
    String(selectedMatch?.awayYellowCards ?? 0)
  );
  const [lineupNote, setLineupNote] = useState(selectedMatch?.lineupNote ?? '');
  const [updatingMatch, setUpdatingMatch] = useState(false);
  const [autoAlertMatch, setAutoAlertMatch] = useState(true);
  const [error, setError] = useState('');

  const handleSelectMatch = (id: string) => {
    setSelectedMatchId(id);
    const m = liveMatches.find((item) => item.id === id);
    if (m) {
      setPhase(m.phase);
      setMinute(String(m.minute));
      setHomeScore(String(m.homeScore));
      setAwayScore(String(m.awayScore));
      setHtScore(m.htScore ?? '');
      setHomePoss(String(m.homePossession));
      setHomeShots(String(m.homeShots));
      setAwayShots(String(m.awayShots));
      setHomeCorners(String(m.homeCorners));
      setAwayCorners(String(m.awayCorners));
      setHomeYellow(String(m.homeYellowCards));
      setAwayYellow(String(m.awayYellowCards));
      setLineupNote(m.lineupNote ?? '');
    }
  };

  const handleSendBroadcast = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim() || !message.trim()) {
      setError('Enter both alert title and message.');
      return;
    }
    setSending(true);
    try {
      const ctaMap: Record<VipSector, string> = {
        accumulator: 'Unlock 100+ Odds',
        'correct-score': 'Unlock Correct Score',
        'corners-bookings': 'Unlock Corners & Bookings',
      };
      await broadcastNotificationCloud({
        type: notifType,
        title: title.trim(),
        message: message.trim(),
        matchLabel: matchLabel.trim() || undefined,
        sector: sector || undefined,
        ctaLabel: sector ? ctaMap[sector] : undefined,
      });
      setTitle('');
      setMessage('');
      setMatchLabel('');
      onNotifyLocal('Alert broadcast sent to all registered members!');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not send broadcast.'
      );
    } finally {
      setSending(false);
    }
  };

  const handlePushLiveMatch = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedMatch) return;
    setError('');
    setUpdatingMatch(true);
    try {
      const nextHome = parseInt(homeScore, 10) || 0;
      const nextAway = parseInt(awayScore, 10) || 0;
      const nextMin = parseInt(minute, 10) || 0;
      const nextHomePoss = Math.max(0, Math.min(100, parseInt(homePoss, 10) || 50));
      const nextAwayPoss = 100 - nextHomePoss;
      await upsertLiveMatchCloud({
        id: selectedMatch.id,
        league: selectedMatch.league,
        country: selectedMatch.country,
        phase,
        minute: nextMin,
        kickoffLabel:
          phase === 'ft'
            ? `FT · ${selectedMatch.kickoffLabel.replace(/^FT · /, '')}`
            : selectedMatch.kickoffLabel,
        homeTeam: selectedMatch.homeTeam,
        awayTeam: selectedMatch.awayTeam,
        homeScore: nextHome,
        awayScore: nextAway,
        htScore: htScore.trim() || undefined,
        homePossession: nextHomePoss,
        awayPossession: nextAwayPoss,
        homeShots: parseInt(homeShots, 10) || 0,
        awayShots: parseInt(awayShots, 10) || 0,
        homeShotsOnTarget: selectedMatch.homeShotsOnTarget,
        awayShotsOnTarget: selectedMatch.awayShotsOnTarget,
        homeCorners: parseInt(homeCorners, 10) || 0,
        awayCorners: parseInt(awayCorners, 10) || 0,
        homeYellowCards: parseInt(homeYellow, 10) || 0,
        awayYellowCards: parseInt(awayYellow, 10) || 0,
        homeRedCards: selectedMatch.homeRedCards,
        awayRedCards: selectedMatch.awayRedCards,
        lineupNote: lineupNote.trim() || undefined,
        isVipLinked: selectedMatch.isVipLinked,
      });

      if (autoAlertMatch) {
        const type: NotificationType =
          phase === 'lineups'
            ? 'lineup'
            : phase === 'ht'
              ? 'halftime'
              : phase === 'ft'
                ? 'fulltime'
                : 'kickoff';
        await broadcastNotificationCloud({
          type,
          title: `${selectedMatch.homeTeam} ${nextHome}–${nextAway} ${selectedMatch.awayTeam} (${phase.toUpperCase()})`,
          message:
            lineupNote.trim() ||
            `Status updated to ${phase.toUpperCase()} (${nextMin}'). Check Live & FT for full stats.`,
          matchLabel: `${selectedMatch.league} · ${nextMin}'`,
          sector: selectedMatch.isVipLinked ? 'accumulator' : undefined,
          ctaLabel: selectedMatch.isVipLinked ? 'Unlock 100+ Odds' : undefined,
        });
      }

      onNotifyLocal('Live match updated & synced to members!');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not update live match.'
      );
    } finally {
      setUpdatingMatch(false);
    }
  };

  return (
    <section className="rounded-xl border border-emerald-500/30 bg-[#131c31] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="inline-flex items-center gap-2 font-display text-2xl font-bold tracking-wide text-slate-100">
            <Radio className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            <span>Live Alerts &amp; Match Broadcasts</span>
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Push real-time kickoff, lineup, HT/FT, new pick &amp; VIP winning
            alerts to every registered member.
          </p>
        </div>

        {!isAdmin && (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer whitespace-nowrap"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {member ? 'Switch to Admin Google' : 'Sign In as Admin'}
            </span>
          </button>
        )}
      </div>

      {!isAdmin ? (
        <p className="rounded-lg border border-slate-800 bg-[#0b1120] px-4 py-3 text-xs text-slate-400">
          Sign in with your verified admin Google account to push live match
          scores and broadcast alerts directly to all members in the cloud.
        </p>
      ) : (
        <div className="space-y-6">
          {error && (
            <p role="alert" className="text-xs font-medium text-rose-400">
              {error}
            </p>
          )}

          {/* Broadcast Alert Form */}
          <form
            onSubmit={handleSendBroadcast}
            className="space-y-3 rounded-lg border border-slate-800 bg-[#0b1120] p-4"
          >
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Send Instant Alert to Members</span>
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select
                value={notifType}
                onChange={(e) =>
                  setNotifType(e.target.value as NotificationType)
                }
                aria-label="Alert type"
                className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100"
              >
                <option value="vip-win">VIP Winning Selection</option>
                <option value="vip-promo">VIP Upgrade Promo</option>
                <option value="selection">New Bet Selection</option>
                <option value="kickoff">Match Kickoff</option>
                <option value="lineup">Lineup Drop</option>
                <option value="halftime">Half-Time Score</option>
                <option value="fulltime">Full-Time Score</option>
              </select>

              <select
                value={sector}
                onChange={(e) => setSector(e.target.value as VipSector | '')}
                aria-label="Link VIP sector CTA"
                className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100"
              >
                <option value="">No VIP button</option>
                <option value="accumulator">Link: 100+ Odds</option>
                <option value="correct-score">Link: Correct Score</option>
                <option value="corners-bookings">
                  Link: Corners &amp; Bookings
                </option>
              </select>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Alert title (e.g., VIP Won 118 Odds!)"
                className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 sm:col-span-2"
              />

              <input
                type="text"
                value={matchLabel}
                onChange={(e) => setMatchLabel(e.target.value)}
                placeholder="Short label (optional, e.g., 6/6 Won · VIP-61840)"
                className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 sm:col-span-2"
              />

              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Alert message encouraging members or sharing match updates..."
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 sm:col-span-2"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-amber-400 px-4 text-xs font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-60 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{sending ? 'Sending...' : 'Broadcast Alert Now'}</span>
            </button>
          </form>

          {/* Update Live Match Score & Phase */}
          {liveMatches.length > 0 && (
            <form
              onSubmit={handlePushLiveMatch}
              className="space-y-3 rounded-lg border border-slate-800 bg-[#0b1120] p-4"
            >
              <p className="text-xs font-semibold text-emerald-400">
                Update Live Match Score / Phase
              </p>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <select
                  value={selectedMatchId}
                  onChange={(e) => handleSelectMatch(e.target.value)}
                  className="col-span-2 h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100"
                >
                  {liveMatches.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.homeTeam} vs {m.awayTeam} ({m.phase.toUpperCase()})
                    </option>
                  ))}
                </select>

                <select
                  value={phase}
                  onChange={(e) => setPhase(e.target.value as MatchPhase)}
                  className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="lineups">Lineups</option>
                  <option value="live">Live</option>
                  <option value="ht">Half-Time</option>
                  <option value="ft">Full-Time</option>
                </select>

                <input
                  type="number"
                  min={0}
                  max={130}
                  value={minute}
                  onChange={(e) => setMinute(e.target.value)}
                  placeholder="Min"
                  className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100"
                />

                <input
                  type="number"
                  min={0}
                  max={30}
                  value={homeScore}
                  onChange={(e) => setHomeScore(e.target.value)}
                  placeholder="Home"
                  className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100"
                />

                <input
                  type="number"
                  min={0}
                  max={30}
                  value={awayScore}
                  onChange={(e) => setAwayScore(e.target.value)}
                  placeholder="Away"
                  className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100"
                />

                <input
                  type="text"
                  value={htScore}
                  onChange={(e) => setHtScore(e.target.value)}
                  placeholder="HT score (e.g. HT 1–0)"
                  className="col-span-2 h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100"
                />

                <input
                  type="number"
                  min={0}
                  max={100}
                  value={homePoss}
                  onChange={(e) => setHomePoss(e.target.value)}
                  placeholder="Home Poss %"
                  aria-label="Home possession percent"
                  className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100"
                />

                <input
                  type="number"
                  min={0}
                  max={100}
                  value={homeShots}
                  onChange={(e) => setHomeShots(e.target.value)}
                  placeholder="Home Shots"
                  aria-label="Home shots"
                  className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100"
                />

                <input
                  type="number"
                  min={0}
                  max={100}
                  value={awayShots}
                  onChange={(e) => setAwayShots(e.target.value)}
                  placeholder="Away Shots"
                  aria-label="Away shots"
                  className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100"
                />

                <input
                  type="number"
                  min={0}
                  max={60}
                  value={homeCorners}
                  onChange={(e) => setHomeCorners(e.target.value)}
                  placeholder="Home Corners"
                  aria-label="Home corners"
                  className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100"
                />

                <input
                  type="number"
                  min={0}
                  max={60}
                  value={awayCorners}
                  onChange={(e) => setAwayCorners(e.target.value)}
                  placeholder="Away Corners"
                  aria-label="Away corners"
                  className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100"
                />

                <input
                  type="number"
                  min={0}
                  max={20}
                  value={homeYellow}
                  onChange={(e) => setHomeYellow(e.target.value)}
                  placeholder="Home Cards"
                  aria-label="Home yellow cards"
                  className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100"
                />

                <input
                  type="number"
                  min={0}
                  max={20}
                  value={awayYellow}
                  onChange={(e) => setAwayYellow(e.target.value)}
                  placeholder="Away Cards"
                  aria-label="Away yellow cards"
                  className="h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100"
                />

                <input
                  type="text"
                  value={lineupNote}
                  onChange={(e) => setLineupNote(e.target.value)}
                  placeholder="Lineup or match update note..."
                  className="col-span-2 sm:col-span-4 h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoAlertMatch}
                  onChange={(e) => setAutoAlertMatch(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-emerald-500"
                />
                <span>Automatically notify all members about this update</span>
              </label>

              <button
                type="submit"
                disabled={updatingMatch}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-emerald-500 px-4 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60 cursor-pointer"
              >
                <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {updatingMatch ? 'Publishing...' : 'Publish Live Update'}
                </span>
              </button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
