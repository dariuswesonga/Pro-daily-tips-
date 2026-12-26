import { FormEvent, useState } from 'react';
import { Lock, Pencil, Plus, RotateCcw, Trash2, Unlock, X } from 'lucide-react';
import {
  AffiliatePartner,
  AppSettings,
  LiveMatchStat,
  MatchStatus,
  MatchTip,
  MemberProfile,
  TipTier,
  VipSector,
  WinningSlipRecord,
} from '../types';
import { AdminBroadcastPanel } from './AdminBroadcastPanel';
import { WinningSlipEditor } from './WinningSlipEditor';

interface ManageTipsViewProps {
  tips: MatchTip[];
  settings: AppSettings;
  affiliates: AffiliatePartner[];
  lastFreeWin: WinningSlipRecord;
  lastVipWin: WinningSlipRecord;
  lastCorrectScoreWin: WinningSlipRecord;
  lastCornersBookingsWin: WinningSlipRecord;
  onAddTip: (tip: Omit<MatchTip, 'id'>) => void;
  onUpdateTip: (tip: MatchTip) => void;
  onDeleteTip: (id: string) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUpdateAffiliate: (id: string, patch: Partial<AffiliatePartner>) => void;
  onUpdateFreeWin: (record: WinningSlipRecord) => void;
  onUpdateVipWin: (record: WinningSlipRecord) => void;
  onUpdateCorrectScoreWin: (record: WinningSlipRecord) => void;
  onUpdateCornersBookingsWin: (record: WinningSlipRecord) => void;
  onResetDefaults: () => void;
  onLockAdmin: () => void;
  member: MemberProfile | null;
  liveMatches: LiveMatchStat[];
  onSignInAdmin: () => void;
  onNotifyLocal: (msg: string) => void;
}

const VIP_SECTOR_LABELS: Record<VipSector, string> = {
  accumulator: '100+ Odds',
  'correct-score': 'Correct Score',
  'corners-bookings': 'Corners & Bookings',
};

interface TipFormState {
  league: string;
  time: string;
  match: string;
  tip: string;
  odds: string;
  tier: TipTier;
  sector: VipSector;
  status: MatchStatus;
  note: string;
}

const EMPTY_FORM: TipFormState = {
  league: 'Premier League',
  time: '20:00',
  match: '',
  tip: '',
  odds: '1.75',
  tier: 'free',
  sector: 'accumulator',
  status: 'pending',
  note: '',
};

export function ManageTipsView({
  tips,
  settings,
  affiliates,
  lastFreeWin,
  lastVipWin,
  lastCorrectScoreWin,
  lastCornersBookingsWin,
  onAddTip,
  onUpdateTip,
  onDeleteTip,
  onUpdateSettings,
  onUpdateAffiliate,
  onUpdateFreeWin,
  onUpdateVipWin,
  onUpdateCorrectScoreWin,
  onUpdateCornersBookingsWin,
  onResetDefaults,
  onLockAdmin,
  member,
  liveMatches,
  onSignInAdmin,
  onNotifyLocal,
}: ManageTipsViewProps) {
  const [form, setForm] = useState<TipFormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedOdds = parseFloat(form.odds);

    if (!form.match.trim() || !form.tip.trim() || !form.league.trim()) {
      setFormError('Please enter league, match, and tip pick.');
      return;
    }

    if (!Number.isFinite(parsedOdds) || parsedOdds < 1.01) {
      setFormError('Odds must be a number of 1.01 or higher.');
      return;
    }

    setFormError(null);

    const payload = {
      league: form.league.trim(),
      time: form.time.trim() || '20:00',
      match: form.match.trim(),
      tip: form.tip.trim(),
      odds: Math.round(parsedOdds * 100) / 100,
      tier: form.tier,
      sector: form.tier === 'vip' ? form.sector : undefined,
      status: form.status,
      note: form.note.trim() || undefined,
    };

    if (editingId) {
      onUpdateTip({ id: editingId, ...payload });
      setEditingId(null);
    } else {
      onAddTip(payload);
    }

    setForm(EMPTY_FORM);
  };

  const startEdit = (item: MatchTip) => {
    setEditingId(item.id);
    setFormError(null);
    setForm({
      league: item.league,
      time: item.time,
      match: item.match,
      tip: item.tip,
      odds: item.odds.toFixed(2),
      tier: item.tier,
      sector: item.sector ?? 'accumulator',
      status: item.status,
      note: item.note ?? '',
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
  };

  return (
    <div className="space-y-6">
      {/* Live Alerts & Match Broadcasts (Firestore Real-Time Sync) */}
      <AdminBroadcastPanel
        member={member}
        liveMatches={liveMatches}
        onSignIn={onSignInAdmin}
        onNotifyLocal={onNotifyLocal}
      />

      {/* Settings: Booking Code & VIP Link */}
      <section className="rounded-xl border border-slate-800/90 bg-[#131c31] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-wide text-slate-100">
              Slip &amp; VIP Settings
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Changes save automatically in your browser and update the live app.
            </p>
          </div>

          <button
            type="button"
            onClick={onLockAdmin}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-700 hover:text-white cursor-pointer whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Lock Admin</span>
          </button>
        </div>

        {/* VIP Lock Toggle */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0b1120] px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-slate-100">
              VIP Predictions Access
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              {settings.vipLocked
                ? 'Locked — visitors enter today’s VIP Access Code after M-Pesa payment.'
                : 'Unlocked — all VIP selections are visible to everyone without a code.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ vipLocked: !settings.vipLocked })
            }
            aria-pressed={!settings.vipLocked}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              settings.vipLocked
                ? 'bg-amber-400/15 text-amber-300 border border-amber-400/40 hover:bg-amber-400/25'
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
            }`}
          >
            {settings.vipLocked ? (
              <>
                <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unlock VIP Picks</span>
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lock VIP Picks</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="setting-booking-code"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Booking Code
            </label>
            <input
              id="setting-booking-code"
              type="text"
              value={settings.bookingCode}
              onChange={(e) =>
                onUpdateSettings({ bookingCode: e.target.value })
              }
              placeholder="BET-84920"
              className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="setting-bookmaker"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Slip Label / Bookmaker
            </label>
            <input
              id="setting-bookmaker"
              type="text"
              value={settings.bookmakerName}
              onChange={(e) =>
                onUpdateSettings({ bookmakerName: e.target.value })
              }
              placeholder="Main Slip"
              className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="setting-paybill-bank"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Bank Name
            </label>
            <input
              id="setting-paybill-bank"
              type="text"
              value={settings.paybillBankName}
              onChange={(e) =>
                onUpdateSettings({ paybillBankName: e.target.value })
              }
              placeholder="Co-operative Bank"
              className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="setting-paybill-number"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Paybill Number
            </label>
            <input
              id="setting-paybill-number"
              type="text"
              value={settings.paybillNumber}
              onChange={(e) =>
                onUpdateSettings({ paybillNumber: e.target.value })
              }
              placeholder="400200"
              className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm tabular-nums text-emerald-300 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="setting-paybill-account"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Account Number
            </label>
            <input
              id="setting-paybill-account"
              type="text"
              value={settings.paybillAccountNumber}
              onChange={(e) =>
                onUpdateSettings({ paybillAccountNumber: e.target.value })
              }
              placeholder="25411812880901"
              className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm tabular-nums text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="setting-mpesa-number"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              SMS Number (Forward M-Pesa Message)
            </label>
            <input
              id="setting-mpesa-number"
              type="text"
              value={settings.mpesaNumber}
              onChange={(e) =>
                onUpdateSettings({ mpesaNumber: e.target.value })
              }
              placeholder="0118128809"
              className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm tabular-nums text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <p className="mb-2 text-xs font-medium text-slate-300">
              Daily VIP Access Codes (Separate Code Per Sector)
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="setting-vip-code-acca"
                  className="mb-1.5 block text-[11px] font-medium text-slate-400"
                >
                  100+ Odds Code
                </label>
                <input
                  id="setting-vip-code-acca"
                  type="text"
                  value={settings.vipSectorCodes.accumulator}
                  onChange={(e) =>
                    onUpdateSettings({
                      vipSectorCodes: {
                        ...settings.vipSectorCodes,
                        accumulator: e.target.value,
                      },
                    })
                  }
                  placeholder="VIP26"
                  className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm uppercase tracking-wider text-amber-300 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="setting-vip-code-cs"
                  className="mb-1.5 block text-[11px] font-medium text-slate-400"
                >
                  Correct Score Code
                </label>
                <input
                  id="setting-vip-code-cs"
                  type="text"
                  value={settings.vipSectorCodes['correct-score']}
                  onChange={(e) =>
                    onUpdateSettings({
                      vipSectorCodes: {
                        ...settings.vipSectorCodes,
                        'correct-score': e.target.value,
                      },
                    })
                  }
                  placeholder="VIP27"
                  className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm uppercase tracking-wider text-amber-300 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="setting-vip-code-cb"
                  className="mb-1.5 block text-[11px] font-medium text-slate-400"
                >
                  Corners &amp; Bookings Code
                </label>
                <input
                  id="setting-vip-code-cb"
                  type="text"
                  value={settings.vipSectorCodes['corners-bookings']}
                  onChange={(e) =>
                    onUpdateSettings({
                      vipSectorCodes: {
                        ...settings.vipSectorCodes,
                        'corners-bookings': e.target.value,
                      },
                    })
                  }
                  placeholder="VIP28"
                  className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm uppercase tracking-wider text-amber-300 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">
              Each code unlocks only its own VIP sector. Visitors must enter a
              separate code for each sector.
            </p>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="setting-mpesa-instructions"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Paybill Payment Instructions
            </label>
            <textarea
              id="setting-mpesa-instructions"
              rows={2}
              value={settings.mpesaInstructions}
              onChange={(e) =>
                onUpdateSettings({ mpesaInstructions: e.target.value })
              }
              placeholder="Pay KSh 100 via M-Pesa Paybill 400200, Account 25411812880901 (Co-operative Bank), then forward the M-Pesa confirmation SMS to 0118128809 to receive today's VIP Access Code."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm leading-relaxed text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Betting Partner Referral Links */}
      <section className="rounded-xl border border-slate-800/90 bg-[#131c31] p-5 sm:p-6">
        <h2 className="font-display text-2xl font-bold tracking-wide text-slate-100">
          Betting Partner Links
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Replace &quot;#&quot; with your referral URLs. Links with &quot;#&quot;
          show a coming-soon notice until configured.
        </p>

        <div className="mt-4 divide-y divide-slate-800/80">
          {affiliates.map((site) => (
            <div
              key={site.id}
              className="grid grid-cols-1 gap-3 py-4 first:pt-1 last:pb-1 sm:grid-cols-[160px_180px_minmax(0,1fr)] sm:items-end"
            >
              <div>
                <label
                  htmlFor={`aff-name-${site.id}`}
                  className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-300"
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: site.bgColor }}
                  />
                  Partner Name
                </label>
                <input
                  id={`aff-name-${site.id}`}
                  type="text"
                  value={site.name}
                  onChange={(e) =>
                    onUpdateAffiliate(site.id, { name: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor={`aff-bonus-${site.id}`}
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Bonus Text
                </label>
                <input
                  id={`aff-bonus-${site.id}`}
                  type="text"
                  value={site.bonus}
                  onChange={(e) =>
                    onUpdateAffiliate(site.id, { bonus: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor={`aff-link-${site.id}`}
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Referral URL
                </label>
                <input
                  id={`aff-link-${site.id}`}
                  type="text"
                  value={site.link}
                  onChange={(e) =>
                    onUpdateAffiliate(site.id, { link: e.target.value })
                  }
                  placeholder="https://..."
                  className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Last Winning Selections Editor */}
      <WinningSlipEditor
        lastFreeWin={lastFreeWin}
        lastVipWin={lastVipWin}
        lastCorrectScoreWin={lastCorrectScoreWin}
        lastCornersBookingsWin={lastCornersBookingsWin}
        onUpdateFreeWin={onUpdateFreeWin}
        onUpdateVipWin={onUpdateVipWin}
        onUpdateCorrectScoreWin={onUpdateCorrectScoreWin}
        onUpdateCornersBookingsWin={onUpdateCornersBookingsWin}
      />

      {/* Add / Edit Match Form */}
      <section className="rounded-xl border border-slate-800/90 bg-[#131c31] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold tracking-wide text-slate-100">
            {editingId ? 'Edit Match Tip' : 'Add Daily Match'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Cancel
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="tip-league"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                League
              </label>
              <input
                id="tip-league"
                type="text"
                value={form.league}
                onChange={(e) => setForm({ ...form, league: e.target.value })}
                placeholder="Premier League"
                className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="tip-time"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Kickoff Time
              </label>
              <input
                id="tip-time"
                type="text"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                placeholder="22:00"
                className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm tabular-nums text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="tip-odds"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Odds
              </label>
              <input
                id="tip-odds"
                type="number"
                step="0.01"
                min="1.01"
                inputMode="decimal"
                value={form.odds}
                onChange={(e) => setForm({ ...form, odds: e.target.value })}
                placeholder="1.75"
                className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-sm tabular-nums text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="tip-match"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Match Fixture
              </label>
              <input
                id="tip-match"
                type="text"
                value={form.match}
                onChange={(e) => setForm({ ...form, match: e.target.value })}
                placeholder="Arsenal vs Chelsea"
                className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="tip-pick"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Tip Pick
              </label>
              <input
                id="tip-pick"
                type="text"
                value={form.tip}
                onChange={(e) => setForm({ ...form, tip: e.target.value })}
                placeholder="Home Win (1)"
                className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="tip-tier"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Section
              </label>
              <select
                id="tip-tier"
                value={form.tier}
                onChange={(e) =>
                  setForm({ ...form, tier: e.target.value as TipTier })
                }
                className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
              >
                <option value="free">Free Tips</option>
                <option value="vip">VIP Picks</option>
              </select>
            </div>

            {form.tier === 'vip' && (
              <div>
                <label
                  htmlFor="tip-sector"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  VIP Sector
                </label>
                <select
                  id="tip-sector"
                  value={form.sector}
                  onChange={(e) =>
                    setForm({ ...form, sector: e.target.value as VipSector })
                  }
                  className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-amber-200 focus:border-amber-400 focus:outline-none"
                >
                  <option value="accumulator">100+ Odds</option>
                  <option value="correct-score">Correct Score</option>
                  <option value="corners-bookings">Corners &amp; Bookings</option>
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="tip-status"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Result Status
              </label>
              <select
                id="tip-status"
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as MatchStatus })
                }
                className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
              >
                <option value="pending">Pending</option>
                <option value="won">Won</option>
                <option value="lost">Lost</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-1">
              <label
                htmlFor="tip-note"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Short Note (Optional)
              </label>
              <input
                id="tip-note"
                type="text"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Home team unbeaten in 6..."
                className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-xs font-medium text-rose-400">
              {formError}
            </p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 transition-all duration-150 hover:bg-emerald-400 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{editingId ? 'Save Changes' : 'Add Match'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Current Matches List */}
      <section className="rounded-xl border border-slate-800/90 bg-[#131c31] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-wide text-slate-100">
              Scheduled Matches ({tips.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Edit, update match results, or remove fixtures.
            </p>
          </div>

          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setConfirmReset(false);
                }}
                className="inline-flex min-h-[38px] items-center rounded-lg bg-rose-500 px-3 text-xs font-semibold text-white hover:bg-rose-400 cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-700 px-3 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Defaults</span>
            </button>
          )}
        </div>

        <div className="mt-4 divide-y divide-slate-800/80">
          {tips.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3.5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span
                    className={
                      item.tier === 'vip'
                        ? 'font-semibold text-amber-400'
                        : 'font-semibold text-emerald-400'
                    }
                  >
                    {item.tier === 'vip'
                      ? `VIP · ${VIP_SECTOR_LABELS[item.sector ?? 'accumulator']}`
                      : 'Free'}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>{item.league}</span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">{item.time}</span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="capitalize">{item.status}</span>
                </div>
                <p className="mt-0.5 text-sm font-semibold text-slate-100">
                  {item.match}
                  <span className="ml-2 font-normal text-slate-400">
                    — {item.tip}{' '}
                    <span className="font-mono font-semibold tabular-nums text-slate-200">
                      ({item.odds.toFixed(2)})
                    </span>
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  aria-label={`Edit ${item.match}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTip(item.id)}
                  aria-label={`Delete ${item.match}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 text-slate-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}

          {tips.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-400">
              No matches scheduled. Add your first match using the form above.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
