import { FormEvent, useState } from 'react';
import {
  Check,
  Copy,
  Lock,
  MessageSquareText,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { VIP_IMAGE_URL } from '../data/defaults';
import {
  AppSettings,
  MatchTip,
  VipSector,
  WinningSlipRecord,
} from '../types';
import { LastWinningSlip } from './LastWinningSlip';
import { MatchCard } from './MatchCard';

interface VipSectionProps {
  vipTips: MatchTip[];
  lastVipWin: WinningSlipRecord;
  lastCorrectScoreWin: WinningSlipRecord;
  lastCornersBookingsWin: WinningSlipRecord;
  settings: AppSettings;
  activeSector: VipSector;
  onSectorChange: (sector: VipSector) => void;
  sectorUnlockState: Record<VipSector, boolean>;
  unlockedByVisitorSector: Record<VipSector, boolean>;
  slipIds: string[];
  onToggleSlip: (id: string) => void;
  onUnlockSectorWithCode: (sector: VipSector, code: string) => boolean;
  onRelockVisitorSector: (sector: VipSector) => void;
  onCopyText: (value: string, toastLabel: string) => Promise<void>;
}

const VIP_SECTORS: {
  id: VipSector;
  label: string;
  todayTitle: string;
  lastWinTitle: string;
}[] = [
  {
    id: 'accumulator',
    label: '100+ Odds',
    todayTitle: "Today's VIP Slate",
    lastWinTitle: 'Last VIP Winning Selection',
  },
  {
    id: 'correct-score',
    label: 'Correct Score',
    todayTitle: "Today's Correct Score Picks",
    lastWinTitle: 'Last Correct Score Winning Selection',
  },
  {
    id: 'corners-bookings',
    label: 'Corners & Bookings',
    todayTitle: "Today's Corners & Bookings",
    lastWinTitle: 'Last Corners & Bookings Winning Selection',
  },
];

export function VipSection({
  vipTips,
  lastVipWin,
  lastCorrectScoreWin,
  lastCornersBookingsWin,
  settings,
  activeSector,
  onSectorChange,
  sectorUnlockState,
  unlockedByVisitorSector,
  slipIds,
  onToggleSlip,
  onUnlockSectorWithCode,
  onRelockVisitorSector,
  onCopyText,
}: VipSectionProps) {
  const [imageError, setImageError] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');
  const [copiedField, setCopiedField] = useState<
    'paybill' | 'account' | 'sms' | null
  >(null);

  const tipsForSector = (sector: VipSector) =>
    vipTips.filter((t) => (t.sector ?? 'accumulator') === sector);

  const activeSectorMeta =
    VIP_SECTORS.find((s) => s.id === activeSector) ?? VIP_SECTORS[0];
  const isSectorUnlocked = sectorUnlockState[activeSector];
  const isUnlockedByVisitor = unlockedByVisitorSector[activeSector];

  const activeSectorTips = tipsForSector(activeSector);
  const activeSectorCombinedOdds =
    activeSectorTips.length > 0
      ? activeSectorTips.reduce((acc, t) => acc * t.odds, 1)
      : 0;

  const accumulatorTips = tipsForSector('accumulator');
  const accumulatorCombinedOdds =
    accumulatorTips.length > 0
      ? accumulatorTips.reduce((acc, t) => acc * t.odds, 1)
      : 0;

  const activeLastWinRecord =
    activeSector === 'correct-score'
      ? lastCorrectScoreWin
      : activeSector === 'corners-bookings'
        ? lastCornersBookingsWin
        : lastVipWin;

  const unlockedCount = VIP_SECTORS.filter(
    (s) => sectorUnlockState[s.id]
  ).length;

  const handleSectorSwitch = (sector: VipSector) => {
    onSectorChange(sector);
    setCodeInput('');
    setCodeError('');
  };

  const handleFieldCopy = async (
    field: 'paybill' | 'account' | 'sms',
    value: string,
    toastLabel: string
  ) => {
    await onCopyText(value, toastLabel);
    setCopiedField(field);
    window.setTimeout(() => {
      setCopiedField((prev) => (prev === field ? null : prev));
    }, 2000);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = codeInput.trim();
    if (!trimmed) {
      setCodeError(`Please enter the ${activeSectorMeta.label} access code.`);
      return;
    }
    const ok = onUnlockSectorWithCode(activeSector, trimmed);
    if (ok) {
      setCodeError('');
      setCodeInput('');
    } else {
      setCodeError(
        `Invalid code for ${activeSectorMeta.label}. Each VIP sector has its own separate code. Pay via Paybill ${settings.paybillNumber}, Account ${settings.paybillAccountNumber}, and forward the M-Pesa message to ${settings.mpesaNumber} for the ${activeSectorMeta.label} code.`
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Editorial VIP Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-[#131c31]">
        {!imageError ? (
          <img
            src={VIP_IMAGE_URL}
            alt="Stadium players tunnel illuminated with warm golden lights leading onto a night pitch"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-52 w-full object-cover sm:h-60"
          />
        ) : (
          <div className="h-52 w-full bg-gradient-to-br from-slate-900 via-[#1a1610] to-amber-950/40 sm:h-60" />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0b1120] via-[#0b1120]/75 to-[#0b1120]/25"
        />

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-amber-400">
                {isSectorUnlocked ? (
                  <>
                    <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {activeSectorMeta.label} Unlocked · {unlockedCount}/3
                      Sectors Open
                    </span>
                  </>
                ) : (
                  <>
                    <span>VIP Sure Odds</span>
                    <span aria-hidden="true" className="text-amber-500/60">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">
                      {vipTips.length} Total Picks
                    </span>
                    <span aria-hidden="true" className="text-amber-500/60">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">
                      {accumulatorCombinedOdds.toFixed(2)} Acca Odds
                    </span>
                  </>
                )}
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                {isSectorUnlocked
                  ? activeSectorMeta.todayTitle
                  : `${activeSectorMeta.label} Locked`}
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-300">
                {isSectorUnlocked
                  ? `Showing today's ${activeSectorMeta.label} selections. Each VIP sector uses its own access code.`
                  : settings.mpesaInstructions}
              </p>
            </div>

            {isSectorUnlocked && isUnlockedByVisitor && (
              <button
                type="button"
                onClick={() => onRelockVisitorSector(activeSector)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-semibold text-slate-200 backdrop-blur-sm transition-colors hover:bg-slate-800 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lock {activeSectorMeta.label}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* VIP Sector Switcher (each sector has its own lock & code) */}
      <div
        role="tablist"
        aria-label="VIP market sectors"
        className="flex flex-wrap items-center gap-2"
      >
        {VIP_SECTORS.map((sector) => {
          const isActive = activeSector === sector.id;
          const unlocked = sectorUnlockState[sector.id];
          const count = tipsForSector(sector.id).length;
          return (
            <button
              key={sector.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSectorSwitch(sector.id)}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                isActive
                  ? 'bg-amber-400 text-slate-950'
                  : 'border border-slate-800 bg-[#131c31] text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              {unlocked ? (
                <Unlock
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isActive ? 'text-slate-950' : 'text-emerald-400'
                  }`}
                  aria-hidden="true"
                />
              ) : (
                <Lock
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isActive ? 'text-slate-950' : 'text-amber-400'
                  }`}
                  aria-hidden="true"
                />
              )}
              <span>
                {sector.label} ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Co-operative Bank M-Pesa Paybill & Per-Sector VIP Code Unlock Card */}
      {!isSectorUnlocked && (
        <section
          aria-label={`Unlock ${activeSectorMeta.label} with M-Pesa Paybill`}
          className="rounded-2xl border border-amber-500/35 bg-[#131c31] p-5 sm:p-6 space-y-5"
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wide text-emerald-400">
              Lipa na M-Pesa · Paybill Only · Separate Code Per Sector
            </p>
            <h3 className="font-display text-2xl font-bold tracking-wide text-white">
              Unlock {activeSectorMeta.label} — {settings.paybillBankName}
            </h3>
          </div>

          {/* Paybill + Account Number Copy Rows */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0b1120] px-4 py-3.5">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  Paybill Number
                </p>
                <p className="mt-0.5 font-mono text-2xl font-bold tracking-wider tabular-nums text-emerald-400">
                  {settings.paybillNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleFieldCopy(
                    'paybill',
                    settings.paybillNumber,
                    'Paybill Number Copied!'
                  )
                }
                className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  copiedField === 'paybill'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                }`}
              >
                {copiedField === 'paybill' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Paybill Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Paybill</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0b1120] px-4 py-3.5">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-400">
                  Account Number ({settings.paybillBankName})
                </p>
                <p className="mt-0.5 break-all font-mono text-xl font-bold tracking-wider tabular-nums text-white sm:text-2xl">
                  {settings.paybillAccountNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleFieldCopy(
                    'account',
                    settings.paybillAccountNumber,
                    'Account Number Copied!'
                  )
                }
                className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  copiedField === 'account'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                }`}
              >
                {copiedField === 'account' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Account Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Account</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Forward M-Pesa Confirmation SMS Notice */}
          <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-amber-500/25 bg-amber-500/5 px-4 py-3.5">
            <div className="flex items-start gap-2.5 max-w-lg">
              <MessageSquareText
                className="mt-0.5 h-4 w-4 text-amber-400 shrink-0"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-slate-200">
                After paying via Paybill,{' '}
                <strong className="font-semibold text-white">
                  forward the M-Pesa confirmation message by SMS to{' '}
                  <span className="font-mono tabular-nums text-amber-300">
                    {settings.mpesaNumber}
                  </span>
                </strong>{' '}
                and mention{' '}
                <strong className="font-semibold text-white">
                  {activeSectorMeta.label}
                </strong>{' '}
                to receive its unique VIP Access Code.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                handleFieldCopy(
                  'sms',
                  settings.mpesaNumber,
                  'SMS Number Copied!'
                )
              }
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                copiedField === 'sms'
                  ? 'bg-amber-400 text-slate-950'
                  : 'border border-amber-400/40 bg-slate-900/70 text-amber-300 hover:bg-amber-400/15'
              }`}
            >
              {copiedField === 'sms' ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Number Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy SMS No.</span>
                </>
              )}
            </button>
          </div>

          {/* Sector-Specific VIP Unlock Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-3 border-t border-slate-800/80 pt-5"
          >
            <label
              htmlFor="vip-access-code-input"
              className="block text-xs font-medium text-slate-300"
            >
              Enter {activeSectorMeta.label} Access Code
            </label>
            <input
              id="vip-access-code-input"
              type="text"
              autoComplete="off"
              value={codeInput}
              onChange={(e) => {
                setCodeInput(e.target.value);
                if (codeError) setCodeError('');
              }}
              placeholder={`Enter ${activeSectorMeta.label} Code`}
              className="h-12 w-full rounded-lg border border-slate-700 bg-[#0b1120] px-4 text-center font-mono text-base font-bold uppercase tracking-[0.2em] text-slate-100 placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />

            {codeError && (
              <p
                role="alert"
                className="text-center text-xs font-medium text-rose-400"
              >
                {codeError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-6 text-sm font-semibold text-slate-950 transition-all duration-150 hover:bg-amber-300 active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              <Unlock className="h-4 w-4" aria-hidden="true" />
              <span>Unlock {activeSectorMeta.label}</span>
            </button>
          </form>
        </section>
      )}

      {/* Active Sector's TODAY'S SELECTION — completely hidden until THIS sector is unlocked */}
      {isSectorUnlocked && (
        <section aria-label={activeSectorMeta.todayTitle} className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-2xl font-bold tracking-wide text-slate-100">
              {activeSectorMeta.todayTitle}
            </h3>
            {activeSectorTips.length > 0 && (
              <p className="text-xs text-slate-400">
                {activeSectorTips.length}{' '}
                {activeSectorTips.length === 1 ? 'pick' : 'picks'}
                {activeSector === 'accumulator' && (
                  <>
                    <span aria-hidden="true" className="mx-2 text-slate-600">
                      ·
                    </span>
                    Combined{' '}
                    <span className="font-mono font-semibold tabular-nums text-amber-400">
                      {activeSectorCombinedOdds.toFixed(2)}
                    </span>
                  </>
                )}
              </p>
            )}
          </div>

          {activeSectorTips.length === 0 ? (
            <div className="rounded-xl border border-slate-800/90 bg-[#131c31] p-6 text-center">
              <p className="text-sm text-slate-400">
                No {activeSectorMeta.label} selections scheduled yet. Add them
                inside the Manage tab.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {activeSectorTips.map((item) => (
                <MatchCard
                  key={item.id}
                  tip={item}
                  inSlip={slipIds.includes(item.id)}
                  onToggleSlip={onToggleSlip}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Active Sector's LAST WINNING SELECTION (shown for every VIP sector) */}
      <LastWinningSlip
        record={activeLastWinRecord}
        variant="vip"
        titleOverride={activeSectorMeta.lastWinTitle}
      />

      {/* Plain, grounded VIP steps */}
      <section className="rounded-xl border border-slate-800/90 bg-[#131c31] p-5 sm:p-6">
        <div className="flex items-center gap-2 text-amber-400">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-slate-100">
            How VIP Access Works
          </h3>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 text-sm text-slate-400 sm:grid-cols-3">
          <div>
            <p className="font-medium text-slate-200">1. Pay via Paybill</p>
            <p className="mt-1 leading-relaxed">
              Use Lipa na M-Pesa Paybill {settings.paybillNumber} and account{' '}
              {settings.paybillAccountNumber} ({settings.paybillBankName}).
            </p>
          </div>
          <div>
            <p className="font-medium text-slate-200">
              2. Forward M-Pesa Message
            </p>
            <p className="mt-1 leading-relaxed">
              Forward the M-Pesa confirmation SMS to {settings.mpesaNumber} and
              state which VIP sector you want.
            </p>
          </div>
          <div>
            <p className="font-medium text-slate-200">
              3. Separate Code Per Sector
            </p>
            <p className="mt-1 leading-relaxed">
              100+ Odds, Correct Score, and Corners &amp; Bookings each have
              their own unique daily access code.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
