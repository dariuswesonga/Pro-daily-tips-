/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { Check, Crown } from 'lucide-react';
import { AccumulatorSlip } from './components/AccumulatorSlip';
import { AdminPinGate } from './components/AdminPinGate';
import { AffiliateSection } from './components/AffiliateSection';
import { Header } from './components/Header';
import { LastWinningSlip } from './components/LastWinningSlip';
import { LiveAlertsBanner } from './components/LiveAlertsBanner';
import { LiveMatchesView } from './components/LiveMatchesView';
import { ManageTipsView } from './components/ManageTipsView';
import { MatchAnalysisSection } from './components/MatchAnalysisSection';
import { MatchCard } from './components/MatchCard';
import { MemberAuthBanner } from './components/MemberAuthBanner';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NotificationCenter } from './components/NotificationCenter';
import { PinnedVipWinsStrip } from './components/PinnedVipWinsStrip';
import { VipSection } from './components/VipSection';
import {
  DEFAULT_AFFILIATES,
  DEFAULT_LAST_CORNERS_BOOKINGS_WIN,
  DEFAULT_LAST_CORRECT_SCORE_WIN,
  DEFAULT_LAST_FREE_WIN,
  DEFAULT_LAST_VIP_WIN,
  DEFAULT_SETTINGS,
  DEFAULT_SLIP_IDS,
  DEFAULT_TIPS,
  HERO_IMAGE_URL,
  LEGACY_STORAGE_KEYS,
  STORAGE_KEY,
  formatDisplayDate,
} from './data/defaults';
import {
  SEED_LIVE_MATCHES,
  buildAutoWelcomeNotifications,
} from './data/liveMatches';
import {
  ensureMemberProfile,
  markNotificationReadCloud,
  signInMemberWithGoogle,
  signOutMember,
  subscribeLiveMatches,
  subscribeNotifications,
  subscribeReadStates,
  triggerBrowserNotification,
  updateMemberPreferences,
} from './lib/cloudSync';
import { auth, testConnection } from './lib/firebase';
import {
  AffiliatePartner,
  AppNotification,
  AppSettings,
  CurrencySymbol,
  LiveMatchStat,
  MatchTip,
  MemberProfile,
  StoredAppState,
  TabView,
  VipSector,
  WinningSlipRecord,
} from './types';

const AUTH_DISMISSED_KEY = 'pdt_auth_prompt_dismissed_v1';
const LOCAL_READ_KEY = 'pdt_local_read_notifs_v1';

function normalizeVipSectorCodes(
  rawSettings?: Partial<AppSettings> & { vipAccessCode?: string }
): Record<VipSector, string> {
  const existing = rawSettings?.vipSectorCodes;
  const legacyAcca =
    typeof rawSettings?.vipAccessCode === 'string' &&
    rawSettings.vipAccessCode.trim().length > 0
      ? rawSettings.vipAccessCode.trim()
      : undefined;

  return {
    accumulator:
      existing?.accumulator?.trim() ||
      legacyAcca ||
      DEFAULT_SETTINGS.vipSectorCodes.accumulator,
    'correct-score':
      existing?.['correct-score']?.trim() ||
      DEFAULT_SETTINGS.vipSectorCodes['correct-score'],
    'corners-bookings':
      existing?.['corners-bookings']?.trim() ||
      DEFAULT_SETTINGS.vipSectorCodes['corners-bookings'],
  };
}

function loadInitialState(): StoredAppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Preserve custom M-Pesa, VIP code, and partner links when rolling out updated slate
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const legacyRaw = window.localStorage.getItem(legacyKey);
        if (legacyRaw) {
          const legacy = JSON.parse(legacyRaw) as Partial<StoredAppState>;
          const legacySettings = (legacy.settings ?? {}) as Partial<AppSettings> & {
            vipAccessCode?: string;
          };
          const migratedSettings: AppSettings = {
            ...DEFAULT_SETTINGS,
            ...legacySettings,
            vipSectorCodes: normalizeVipSectorCodes(legacySettings),
            paybillBankName: DEFAULT_SETTINGS.paybillBankName,
            paybillNumber: DEFAULT_SETTINGS.paybillNumber,
            paybillAccountNumber: DEFAULT_SETTINGS.paybillAccountNumber,
            mpesaInstructions: DEFAULT_SETTINGS.mpesaInstructions,
            vipDescription: DEFAULT_SETTINGS.vipDescription,
            vipLocked: true,
          };
          const migratedAffiliates =
            Array.isArray(legacy.affiliates) && legacy.affiliates.length > 0
              ? legacy.affiliates
              : DEFAULT_AFFILIATES;
          // Roll forward older cached slates automatically so new games & yesterday's wins appear right away
          return {
            tips: DEFAULT_TIPS,
            settings: migratedSettings,
            slipIds: DEFAULT_SLIP_IDS,
            affiliates: migratedAffiliates,
            lastFreeWin: DEFAULT_LAST_FREE_WIN,
            lastVipWin: DEFAULT_LAST_VIP_WIN,
            lastCorrectScoreWin: DEFAULT_LAST_CORRECT_SCORE_WIN,
            lastCornersBookingsWin: DEFAULT_LAST_CORNERS_BOOKINGS_WIN,
          };
        }
      }
      return {
        tips: DEFAULT_TIPS,
        settings: DEFAULT_SETTINGS,
        slipIds: DEFAULT_SLIP_IDS,
        affiliates: DEFAULT_AFFILIATES,
        lastFreeWin: DEFAULT_LAST_FREE_WIN,
        lastVipWin: DEFAULT_LAST_VIP_WIN,
        lastCorrectScoreWin: DEFAULT_LAST_CORRECT_SCORE_WIN,
        lastCornersBookingsWin: DEFAULT_LAST_CORNERS_BOOKINGS_WIN,
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredAppState>;
    const tips = Array.isArray(parsed.tips) ? parsed.tips : DEFAULT_TIPS;
    const parsedSettings = (parsed.settings ?? {}) as Partial<AppSettings> & {
      vipAccessCode?: string;
    };
    const settings: AppSettings = {
      ...DEFAULT_SETTINGS,
      ...parsedSettings,
      vipSectorCodes: normalizeVipSectorCodes(parsedSettings),
      vipLocked: true,
    };
    const affiliates =
      Array.isArray(parsed.affiliates) && parsed.affiliates.length > 0
        ? parsed.affiliates
        : DEFAULT_AFFILIATES;
    const lastFreeWin =
      parsed.lastFreeWin && Array.isArray(parsed.lastFreeWin.items)
        ? parsed.lastFreeWin
        : DEFAULT_LAST_FREE_WIN;
    const lastVipWin =
      parsed.lastVipWin && Array.isArray(parsed.lastVipWin.items)
        ? parsed.lastVipWin
        : DEFAULT_LAST_VIP_WIN;
    const lastCorrectScoreWin =
      parsed.lastCorrectScoreWin &&
      Array.isArray(parsed.lastCorrectScoreWin.items)
        ? parsed.lastCorrectScoreWin
        : DEFAULT_LAST_CORRECT_SCORE_WIN;
    const lastCornersBookingsWin =
      parsed.lastCornersBookingsWin &&
      Array.isArray(parsed.lastCornersBookingsWin.items)
        ? parsed.lastCornersBookingsWin
        : DEFAULT_LAST_CORNERS_BOOKINGS_WIN;
    const validIds = new Set(tips.map((t) => t.id));
    const slipIds = Array.isArray(parsed.slipIds)
      ? parsed.slipIds.filter((id) => validIds.has(id))
      : DEFAULT_SLIP_IDS.filter((id) => validIds.has(id));
    return {
      tips,
      settings,
      slipIds,
      affiliates,
      lastFreeWin,
      lastVipWin,
      lastCorrectScoreWin,
      lastCornersBookingsWin,
    };
  } catch {
    return {
      tips: DEFAULT_TIPS,
      settings: DEFAULT_SETTINGS,
      slipIds: DEFAULT_SLIP_IDS,
      affiliates: DEFAULT_AFFILIATES,
      lastFreeWin: DEFAULT_LAST_FREE_WIN,
      lastVipWin: DEFAULT_LAST_VIP_WIN,
      lastCorrectScoreWin: DEFAULT_LAST_CORRECT_SCORE_WIN,
      lastCornersBookingsWin: DEFAULT_LAST_CORNERS_BOOKINGS_WIN,
    };
  }
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

const ADMIN_PIN = '4208';

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);
  const [tips, setTips] = useState<MatchTip[]>(initial.tips);
  const [settings, setSettings] = useState<AppSettings>(initial.settings);
  const [slipIds, setSlipIds] = useState<string[]>(initial.slipIds);
  const [affiliates, setAffiliates] = useState<AffiliatePartner[]>(
    initial.affiliates
  );
  const [lastFreeWin, setLastFreeWin] = useState<WinningSlipRecord>(
    initial.lastFreeWin
  );
  const [lastVipWin, setLastVipWin] = useState<WinningSlipRecord>(
    initial.lastVipWin
  );
  const [lastCorrectScoreWin, setLastCorrectScoreWin] =
    useState<WinningSlipRecord>(initial.lastCorrectScoreWin);
  const [lastCornersBookingsWin, setLastCornersBookingsWin] =
    useState<WinningSlipRecord>(initial.lastCornersBookingsWin);
  const [stake, setStake] = useState<number>(initial.settings.defaultStake);
  const [activeTab, setActiveTab] = useState<TabView>('free');
  const [activeVipSector, setActiveVipSector] =
    useState<VipSector>('accumulator');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  // Every VIP sector always starts locked by default on each load
  const [unlockedSectorCodes, setUnlockedSectorCodes] = useState<
    Partial<Record<VipSector, string>>
  >({});
  const [selectedLeague, setSelectedLeague] = useState<string>('All');
  const [heroError, setHeroError] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedSlip, setCopiedSlip] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  // Member Auth, Cloud Notifications & Live Matches State
  const [member, setMember] = useState<MemberProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showAuthBanner, setShowAuthBanner] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);

  const [cloudNotifs, setCloudNotifs] = useState<AppNotification[]>([]);
  const [localNotifs, setLocalNotifs] = useState<AppNotification[]>(() =>
    buildAutoWelcomeNotifications()
  );
  const [cloudReadIds, setCloudReadIds] = useState<Set<string>>(new Set());
  const [localReadIds, setLocalReadIds] = useState<Set<string>>(() => {
    try {
      const saved = window.localStorage.getItem(LOCAL_READ_KEY);
      return saved ? new Set(JSON.parse(saved) as string[]) : new Set();
    } catch {
      return new Set();
    }
  });

  const [cloudLiveMatches, setCloudLiveMatches] = useState<LiveMatchStat[]>([]);
  const [simLiveMatches, setSimLiveMatches] =
    useState<LiveMatchStat[]>(SEED_LIVE_MATCHES);
  const [simulationRunning, setSimulationRunning] = useState(false);
  const lastCloudNotifIdRef = useRef<string | null>(null);

  const todayLabel = useMemo(() => formatDisplayDate(new Date()), []);

  useEffect(() => {
    try {
      const payload: StoredAppState = {
        tips,
        settings,
        slipIds,
        affiliates,
        lastFreeWin,
        lastVipWin,
        lastCorrectScoreWin,
        lastCornersBookingsWin,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    tips,
    settings,
    slipIds,
    affiliates,
    lastFreeWin,
    lastVipWin,
    lastCorrectScoreWin,
    lastCornersBookingsWin,
  ]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  // Test Firestore connection + listen to auth state
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const profile = await ensureMemberProfile(user);
          setMember(profile);
          setShowAuthBanner(false);
        } catch (err) {
          console.error('Could not load member profile:', err);
        }
      } else {
        setMember(null);
        setCloudReadIds(new Set());
        try {
          const dismissed =
            window.localStorage.getItem(AUTH_DISMISSED_KEY) === '1';
          if (!dismissed) setShowAuthBanner(true);
        } catch {
          setShowAuthBanner(true);
        }
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Real-time public notifications & live matches subscriptions
  useEffect(() => {
    if (!authReady) return;
    const unsubNotifs = subscribeNotifications((items) => {
      setCloudNotifs(items);
      if (items.length > 0) {
        const newest = items[0];
        if (
          lastCloudNotifIdRef.current &&
          lastCloudNotifIdRef.current !== newest.id
        ) {
          showToast(newest.title);
          if (member?.browserPushEnabled) {
            triggerBrowserNotification(newest.title, newest.message);
          }
        }
        lastCloudNotifIdRef.current = newest.id;
      }
    });
    const unsubMatches = subscribeLiveMatches((items) => {
      setCloudLiveMatches(items);
    });
    return () => {
      unsubNotifs();
      unsubMatches();
    };
  }, [authReady, member?.browserPushEnabled]);

  // Real-time owner-only inbox read states
  useEffect(() => {
    if (!authReady || !member?.uid) return;
    return subscribeReadStates(member.uid, (ids) => {
      setCloudReadIds(ids);
    });
  }, [authReady, member?.uid]);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  const pushAutoNotification = (notif: Omit<AppNotification, 'id' | 'createdAtMs' | 'source'>) => {
    const allowedByPrefs =
      !member ||
      (notif.type === 'kickoff' || notif.type === 'lineup'
        ? member.notifyKickoff
        : notif.type === 'halftime' || notif.type === 'fulltime'
          ? member.notifyHalftimeFulltime
          : notif.type === 'selection'
            ? member.notifyNewSelections
            : member.notifyVipWins);

    if (!allowedByPrefs) return;

    const item: AppNotification = {
      ...notif,
      id: `auto-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAtMs: Date.now(),
      source: 'auto',
    };
    setLocalNotifs((prev) => [item, ...prev].slice(0, 30));
    showToast(item.title);
    if (member?.browserPushEnabled) {
      triggerBrowserNotification(item.title, item.message);
    }
  };

  // Optional Preview Simulation (clearly labeled inside Live & FT)
  useEffect(() => {
    if (!simulationRunning) return;
    const timer = window.setInterval(() => {
      setSimLiveMatches((prev) =>
        prev.map((m) => {
          if (m.phase === 'ft') return m;
          if (m.phase === 'upcoming') {
            pushAutoNotification({
              type: 'lineup',
              title: `Lineups Confirmed: ${m.homeTeam} vs ${m.awayTeam}`,
              message:
                m.lineupNote ||
                'Starting XIs are in — review stats before kickoff.',
              matchLabel: `${m.league} · ${m.kickoffLabel}`,
              sector: m.isVipLinked ? 'accumulator' : undefined,
              ctaLabel: m.isVipLinked ? 'Unlock 100+ Odds' : undefined,
            });
            return { ...m, phase: 'lineups' };
          }
          if (m.phase === 'lineups') {
            pushAutoNotification({
              type: 'kickoff',
              title: `Kickoff: ${m.homeTeam} vs ${m.awayTeam}`,
              message: `Match has started in ${m.league}. Track live corners, shots & cards in Live & FT.`,
              matchLabel: `${m.league} · 1'`,
            });
            return {
              ...m,
              phase: 'live',
              minute: 5,
              homePossession: 52,
              awayPossession: 48,
              homeShots: 1,
              awayShots: 0,
            };
          }
          if (m.phase === 'live') {
            const nextMin = Math.min(90, m.minute + 15);
            const homeGoal = Math.random() < 0.25 ? 1 : 0;
            const awayGoal = Math.random() < 0.2 ? 1 : 0;
            const homeCorner = Math.random() < 0.65 ? 1 : 0;
            const awayCorner = Math.random() < 0.55 ? 1 : 0;
            const nextHomeScore = m.homeScore + homeGoal;
            const nextAwayScore = m.awayScore + awayGoal;

            if (m.minute < 45 && nextMin >= 45) {
              pushAutoNotification({
                type: 'halftime',
                title: `HT: ${m.homeTeam} ${nextHomeScore}–${nextAwayScore} ${m.awayTeam}`,
                message: `Half-time whistle. Corners: ${m.homeCorners + homeCorner}–${m.awayCorners + awayCorner}. Full second half stats live now.`,
                matchLabel: `${m.league} · Half-Time`,
              });
              return {
                ...m,
                phase: 'ht',
                minute: 45,
                homeScore: nextHomeScore,
                awayScore: nextAwayScore,
                htScore: `HT ${nextHomeScore}–${nextAwayScore}`,
                homeShots: m.homeShots + 2,
                awayShots: m.awayShots + 1,
                homeShotsOnTarget: m.homeShotsOnTarget + homeGoal,
                awayShotsOnTarget: m.awayShotsOnTarget + awayGoal,
                homeCorners: m.homeCorners + homeCorner,
                awayCorners: m.awayCorners + awayCorner,
                homeYellowCards:
                  m.homeYellowCards + (Math.random() < 0.35 ? 1 : 0),
                awayYellowCards:
                  m.awayYellowCards + (Math.random() < 0.35 ? 1 : 0),
              };
            }
            if (nextMin >= 90) {
              pushAutoNotification({
                type: 'fulltime',
                title: `FT: ${m.homeTeam} ${nextHomeScore}–${nextAwayScore} ${m.awayTeam}`,
                message: `Full-time (Preview Sim). Final corners ${m.homeCorners + homeCorner}–${m.awayCorners + awayCorner}. Check VIP winning selections.`,
                matchLabel: `${m.league} · Full-Time`,
                sector: m.isVipLinked ? 'accumulator' : undefined,
                ctaLabel: m.isVipLinked ? 'Unlock 100+ Odds' : undefined,
              });
              return {
                ...m,
                phase: 'ft',
                minute: 90,
                homeScore: nextHomeScore,
                awayScore: nextAwayScore,
                homeShots: m.homeShots + 2,
                awayShots: m.awayShots + 2,
                homeShotsOnTarget: m.homeShotsOnTarget + 1,
                awayShotsOnTarget: m.awayShotsOnTarget + awayGoal,
                homeCorners: m.homeCorners + homeCorner,
                awayCorners: m.awayCorners + awayCorner,
                homeYellowCards:
                  m.homeYellowCards + (Math.random() < 0.4 ? 1 : 0),
                awayYellowCards:
                  m.awayYellowCards + (Math.random() < 0.4 ? 1 : 0),
              };
            }
            return {
              ...m,
              minute: nextMin,
              homeScore: nextHomeScore,
              awayScore: nextAwayScore,
              homePossession: Math.min(
                68,
                Math.max(32, m.homePossession + (homeGoal ? 2 : -1))
              ),
              awayPossession: Math.min(
                68,
                Math.max(32, m.awayPossession + (awayGoal ? 2 : -1))
              ),
              homeShots: m.homeShots + 2,
              awayShots: m.awayShots + 1,
              homeShotsOnTarget: m.homeShotsOnTarget + homeGoal,
              awayShotsOnTarget: m.awayShotsOnTarget + awayGoal,
              homeCorners: m.homeCorners + homeCorner,
              awayCorners: m.awayCorners + awayCorner,
              homeYellowCards:
                m.homeYellowCards + (Math.random() < 0.25 ? 1 : 0),
              awayYellowCards:
                m.awayYellowCards + (Math.random() < 0.25 ? 1 : 0),
            };
          }
          if (m.phase === 'ht') {
            return { ...m, phase: 'live', minute: 50 };
          }
          return m;
        })
      );
    }, 5500);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simulationRunning]);

  const allNotifications = useMemo(() => {
    const map = new Map<string, AppNotification>();
    [...cloudNotifs, ...localNotifs].forEach((n) => {
      if (!map.has(n.id)) map.set(n.id, n);
    });
    return Array.from(map.values())
      .sort((a, b) => b.createdAtMs - a.createdAtMs)
      .slice(0, 40);
  }, [cloudNotifs, localNotifs]);

  const combinedReadIds = useMemo(() => {
    const merged = new Set<string>(localReadIds);
    cloudReadIds.forEach((id) => merged.add(id));
    return merged;
  }, [localReadIds, cloudReadIds]);

  const unreadCount = useMemo(
    () => allNotifications.filter((n) => !combinedReadIds.has(n.id)).length,
    [allNotifications, combinedReadIds]
  );

  const displayedLiveMatches = useMemo(() => {
    const map = new Map<string, LiveMatchStat>();
    simLiveMatches.forEach((m) => map.set(m.id, m));
    cloudLiveMatches.forEach((m) => map.set(m.id, m));
    return Array.from(map.values());
  }, [simLiveMatches, cloudLiveMatches]);

  const handleSignInMember = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      const user = await signInMemberWithGoogle();
      const profile = await ensureMemberProfile(user);
      setMember(profile);
      setShowAuthBanner(false);
      showToast(`Welcome, ${profile.displayName}! Alerts enabled.`);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Sign-in was cancelled. Please try again.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOutMember = async () => {
    await signOutMember();
    setMember(null);
    showToast('Signed out');
  };

  const handleDismissAuthBanner = () => {
    setShowAuthBanner(false);
    try {
      window.localStorage.setItem(AUTH_DISMISSED_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handleUpdateMemberPrefs = async (
    patch: Partial<
      Pick<
        MemberProfile,
        | 'notifyKickoff'
        | 'notifyHalftimeFulltime'
        | 'notifyNewSelections'
        | 'notifyVipWins'
        | 'browserPushEnabled'
      >
    >
  ) => {
    if (!member) return;
    setMember((prev) => (prev ? { ...prev, ...patch } : prev));
    try {
      await updateMemberPreferences(member.uid, patch);
      showToast('Alert preferences saved');
    } catch (err) {
      console.error(err);
      showToast('Could not save alert preference');
    }
  };

  const handleMarkNotificationRead = async (notifId: string) => {
    setLocalReadIds((prev) => {
      const next = new Set(prev);
      next.add(notifId);
      try {
        window.localStorage.setItem(
          LOCAL_READ_KEY,
          JSON.stringify(Array.from(next))
        );
      } catch {
        // ignore
      }
      return next;
    });
    if (member?.uid) {
      try {
        await markNotificationReadCloud(member.uid, notifId);
      } catch {
        // ignore non-critical read marker error
      }
    }
  };

  const handleMarkAllNotificationsRead = () => {
    const next = new Set(localReadIds);
    allNotifications.forEach((n) => next.add(n.id));
    setLocalReadIds(next);
    try {
      window.localStorage.setItem(
        LOCAL_READ_KEY,
        JSON.stringify(Array.from(next))
      );
    } catch {
      // ignore
    }
    if (member?.uid) {
      allNotifications.slice(0, 15).forEach((n) => {
        if (!cloudReadIds.has(n.id)) {
          void markNotificationReadCloud(member.uid, n.id);
        }
      });
    }
  };

  const freeTips = useMemo(
    () => tips.filter((t) => t.tier === 'free'),
    [tips]
  );

  const vipTips = useMemo(() => tips.filter((t) => t.tier === 'vip'), [tips]);

  const leagues = useMemo(() => {
    const unique = Array.from(new Set(freeTips.map((t) => t.league)));
    return ['All', ...unique];
  }, [freeTips]);

  const visibleFreeTips = useMemo(() => {
    if (selectedLeague === 'All') return freeTips;
    return freeTips.filter((t) => t.league === selectedLeague);
  }, [freeTips, selectedLeague]);

  const selectedSlipTips = useMemo(() => {
    const map = new Map(tips.map((t) => [t.id, t]));
    return slipIds
      .map((id) => map.get(id))
      .filter((t): t is MatchTip => Boolean(t));
  }, [tips, slipIds]);

  const freeTotalOdds = useMemo(
    () =>
      freeTips.length > 0 ? freeTips.reduce((acc, t) => acc * t.odds, 1) : 0,
    [freeTips]
  );

  const handleToggleSlip = (id: string) => {
    setSlipIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopyCode = async () => {
    const ok = await copyTextSafe(settings.bookingCode);
    setCopiedCode(true);
    showToast(
      ok
        ? `Booking code copied: ${settings.bookingCode}`
        : `Code: ${settings.bookingCode}`
    );
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleCopySlipText = async () => {
    if (selectedSlipTips.length === 0) return;
    const totalOdds = selectedSlipTips.reduce((acc, t) => acc * t.odds, 1);
    const lines = [
      `PRO DAILY TIPS (${todayLabel})`,
      ...selectedSlipTips.map(
        (t) => `- ${t.match} | ${t.tip} @ ${t.odds.toFixed(2)}`
      ),
      `Total Odds: ${totalOdds.toFixed(2)}`,
      `Booking Code: ${settings.bookingCode}`,
    ];
    await copyTextSafe(lines.join('\n'));
    setCopiedSlip(true);
    showToast('Accumulator slip copied for sharing');
    window.setTimeout(() => setCopiedSlip(false), 1800);
  };

  const handleSelectAllFree = () => {
    setSlipIds(freeTips.map((t) => t.id));
    showToast('Loaded all free tips into slip');
  };

  const handleAddTip = (newTip: Omit<MatchTip, 'id'>) => {
    const id = `tip-${Date.now()}`;
    setTips((prev) => [...prev, { id, ...newTip }]);
    if (newTip.tier === 'free') {
      setSlipIds((prev) => [...prev, id]);
    }
    if (newTip.tier === 'vip') {
      const sector: VipSector = newTip.sector ?? 'accumulator';
      const sectorLabel =
        sector === 'correct-score'
          ? 'Correct Score'
          : sector === 'corners-bookings'
            ? 'Corners & Bookings'
            : '100+ Odds';
      pushAutoNotification({
        type: 'selection',
        title: `New VIP ${sectorLabel} Selection Posted`,
        message: `A fresh ${newTip.league} pick has been added to ${sectorLabel}. Unlock before kickoff to view it.`,
        matchLabel: `VIP · ${sectorLabel}`,
        sector,
        ctaLabel: `Unlock ${sectorLabel}`,
      });
    } else {
      pushAutoNotification({
        type: 'selection',
        title: `New Free Pick: ${newTip.match}`,
        message: `${newTip.league} · ${newTip.tip} @ ${newTip.odds.toFixed(2)}. Check it now before kickoff!`,
        matchLabel: `Free · ${newTip.time}`,
      });
    }
  };

  const getSectorCode = (
    sector: VipSector,
    sourceCodes: Record<VipSector, string> = settings.vipSectorCodes
  ) => (sourceCodes[sector] ?? '').trim().toUpperCase();

  const unlockedByVisitorSector: Record<VipSector, boolean> = {
    accumulator:
      getSectorCode('accumulator').length > 0 &&
      (unlockedSectorCodes.accumulator ?? '').trim().toUpperCase() ===
        getSectorCode('accumulator'),
    'correct-score':
      getSectorCode('correct-score').length > 0 &&
      (unlockedSectorCodes['correct-score'] ?? '').trim().toUpperCase() ===
        getSectorCode('correct-score'),
    'corners-bookings':
      getSectorCode('corners-bookings').length > 0 &&
      (unlockedSectorCodes['corners-bookings'] ?? '').trim().toUpperCase() ===
        getSectorCode('corners-bookings'),
  };

  const sectorUnlockState: Record<VipSector, boolean> = {
    accumulator: !settings.vipLocked || unlockedByVisitorSector.accumulator,
    'correct-score':
      !settings.vipLocked || unlockedByVisitorSector['correct-score'],
    'corners-bookings':
      !settings.vipLocked || unlockedByVisitorSector['corners-bookings'],
  };

  const handleUpdateTip = (updated: MatchTip) => {
    const previous = tips.find((item) => item.id === updated.id);
    setTips((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    if (updated.tier === 'vip') {
      const sector: VipSector = updated.sector ?? 'accumulator';
      if (!sectorUnlockState[sector]) {
        setSlipIds((prev) => prev.filter((id) => id !== updated.id));
      }
    }
    if (previous && previous.status !== 'won' && updated.status === 'won') {
      if (updated.tier === 'vip') {
        const sector: VipSector = updated.sector ?? 'accumulator';
        const sectorLabel =
          sector === 'correct-score'
            ? 'Correct Score'
            : sector === 'corners-bookings'
              ? 'Corners & Bookings'
              : '100+ Odds';
        pushAutoNotification({
          type: 'vip-win',
          title: `VIP ${sectorLabel} Winner Landed!`,
          message: `${updated.league} VIP pick settled WON (${updated.odds.toFixed(2)} odds). Unlock today’s ${sectorLabel} code to catch the next big slip!`,
          matchLabel: `VIP · ${sectorLabel}`,
          sector,
          ctaLabel: `Unlock ${sectorLabel}`,
        });
      } else {
        pushAutoNotification({
          type: 'fulltime',
          title: `Free Pick Won: ${updated.match}`,
          message: `${updated.tip} @ ${updated.odds.toFixed(2)} settled WON in ${updated.league}.`,
          matchLabel: `Free · Won`,
        });
      }
    } else {
      showToast(`Updated ${updated.match}`);
    }
  };

  const handleDeleteTip = (id: string) => {
    const target = tips.find((t) => t.id === id);
    setTips((prev) => prev.filter((t) => t.id !== id));
    setSlipIds((prev) => prev.filter((item) => item !== id));
    if (target) showToast(`Removed ${target.match}`);
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    const nextCodes = patch.vipSectorCodes ?? settings.vipSectorCodes;
    const nextGlobalLocked =
      patch.vipLocked !== undefined ? patch.vipLocked : settings.vipLocked;
    setSettings((prev) => ({ ...prev, ...patch }));

    if (nextGlobalLocked) {
      const lockedVipIds = new Set(
        tips
          .filter((t) => {
            if (t.tier !== 'vip') return false;
            const sector: VipSector = t.sector ?? 'accumulator';
            const expected = getSectorCode(sector, nextCodes);
            const entered = (unlockedSectorCodes[sector] ?? '')
              .trim()
              .toUpperCase();
            return !(expected.length > 0 && entered === expected);
          })
          .map((t) => t.id)
      );
      if (lockedVipIds.size > 0) {
        setSlipIds((prev) => prev.filter((id) => !lockedVipIds.has(id)));
      }
    }
  };

  const handleCopyValue = async (value: string, toastLabel: string) => {
    await copyTextSafe(value);
    showToast(toastLabel);
  };

  const handleUnlockSectorWithCode = (
    sector: VipSector,
    code: string
  ): boolean => {
    const normalized = code.trim().toUpperCase();
    const expected = getSectorCode(sector);
    if (expected.length > 0 && normalized === expected) {
      setUnlockedSectorCodes((prev) => ({ ...prev, [sector]: normalized }));
      const label =
        sector === 'correct-score'
          ? 'Correct Score'
          : sector === 'corners-bookings'
            ? 'Corners & Bookings'
            : '100+ Odds';
      showToast(`${label} unlocked!`);
      return true;
    }
    return false;
  };

  const handleRelockVisitorSector = (sector: VipSector) => {
    setUnlockedSectorCodes((prev) => {
      const next = { ...prev };
      delete next[sector];
      return next;
    });
    if (settings.vipLocked) {
      const sectorIds = new Set(
        tips
          .filter(
            (t) => t.tier === 'vip' && (t.sector ?? 'accumulator') === sector
          )
          .map((t) => t.id)
      );
      setSlipIds((prev) => prev.filter((id) => !sectorIds.has(id)));
    }
    showToast('VIP sector locked');
  };

  const handleOpenVipSector = (sector: VipSector) => {
    setActiveVipSector(sector);
    setActiveTab('vip');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCurrencyChange = (currency: CurrencySymbol) => {
    handleUpdateSettings({ currency });
  };

  const handleStakeChange = (value: number) => {
    setStake(value);
    handleUpdateSettings({ defaultStake: value });
  };

  const handleUpdateAffiliate = (
    id: string,
    patch: Partial<AffiliatePartner>
  ) => {
    setAffiliates((prev) =>
      prev.map((site) => (site.id === id ? { ...site, ...patch } : site))
    );
  };

  const handleMissingAffiliateLink = (partnerName: string) => {
    showToast(`Link coming soon for ${partnerName}!`);
  };

  const handleUnlockAdmin = (pin: string): boolean => {
    if (pin === ADMIN_PIN) {
      setIsAdminUnlocked(true);
      showToast('Admin panel unlocked');
      return true;
    }
    return false;
  };

  const handleLockAdmin = () => {
    setIsAdminUnlocked(false);
    showToast('Admin panel locked');
  };

  const handleResetDefaults = () => {
    setTips(DEFAULT_TIPS);
    setSettings(DEFAULT_SETTINGS);
    setSlipIds(DEFAULT_SLIP_IDS);
    setAffiliates(DEFAULT_AFFILIATES);
    setLastFreeWin(DEFAULT_LAST_FREE_WIN);
    setLastVipWin(DEFAULT_LAST_VIP_WIN);
    setLastCorrectScoreWin(DEFAULT_LAST_CORRECT_SCORE_WIN);
    setLastCornersBookingsWin(DEFAULT_LAST_CORNERS_BOOKINGS_WIN);
    setStake(DEFAULT_SETTINGS.defaultStake);
    setSelectedLeague('All');
    showToast('Restored default daily tips');
  };

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100 pb-24 md:pb-12">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        bookingCode={settings.bookingCode}
        copiedCode={copiedCode}
        onCopyCode={handleCopyCode}
        slipCount={selectedSlipTips.length}
        unreadCount={unreadCount}
        onOpenAlerts={() => setAlertsOpen(true)}
        memberInitial={member?.displayName?.charAt(0).toUpperCase()}
      />

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:pt-8">
        {/* Main 2-column desktop layout: Content + Sticky Slip */}
        <div
          className={
            activeTab === 'free'
              ? 'grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_350px] lg:items-start'
              : activeTab === 'slip'
                ? 'mx-auto max-w-xl'
                : 'mx-auto max-w-4xl'
          }
        >
          {/* PRIMARY CONTENT */}
          <div className="min-w-0 space-y-6">
            {activeTab === 'free' && (
              <>
                {/* Automatic Rotating Live Updates & VIP Win Banner */}
                <LiveAlertsBanner
                  notifications={allNotifications}
                  isRegistered={Boolean(member)}
                  onOpenAlerts={() => setAlertsOpen(true)}
                  onOpenVipSector={handleOpenVipSector}
                  onOpenLiveTab={() => setActiveTab('live')}
                  onOpenRegister={() => setShowAuthBanner(true)}
                />

                {/* Atmospheric Matchday Hero Banner */}
                <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-[#131c31]">
                  {!heroError ? (
                    <img
                      src={HERO_IMAGE_URL}
                      alt="Floodlit European football stadium pitch at night before kickoff"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroError(true)}
                      className="h-52 w-full object-cover sm:h-60"
                    />
                  ) : (
                    <div className="h-52 w-full bg-gradient-to-br from-slate-900 via-[#0e1e26] to-emerald-950/50 sm:h-60" />
                  )}

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-[#0b1120]/95 via-[#0b1120]/70 to-[#0b1120]/25"
                  />

                  <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-7">
                    <p className="text-xs font-medium text-emerald-400">
                      {todayLabel}
                    </p>

                    <div>
                      <h1 className="max-w-lg font-display text-4xl font-bold leading-[1.02] tracking-tight text-white sm:text-5xl [text-wrap:balance]">
                        Daily Football Tips
                      </h1>
                      <p className="mt-2 max-w-md text-sm text-slate-300">
                        Curated match selections ready to combine into your
                        accumulator slip.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Flat 3-column Matchday Summary Strip */}
                <section
                  aria-label="Daily overview"
                  className="grid grid-cols-3 divide-x divide-slate-800/90 rounded-xl border border-slate-800/90 bg-[#131c31] py-3.5"
                >
                  <div className="px-4">
                    <p className="text-xs text-slate-400">Free Picks</p>
                    <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-slate-100">
                      {freeTips.length}
                    </p>
                  </div>
                  <div className="px-4">
                    <p className="text-xs text-slate-400">All Odds</p>
                    <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-emerald-400">
                      {freeTotalOdds.toFixed(2)}
                    </p>
                  </div>
                  <div className="px-4">
                    <p className="text-xs text-slate-400">Code</p>
                    <p className="mt-0.5 truncate font-mono text-base font-bold tabular-nums text-slate-100 sm:text-xl">
                      {settings.bookingCode}
                    </p>
                  </div>
                </section>

                {/* Pinned VIP Last Winning Selections (All 3 Sectors) on top of Free Selections */}
                <PinnedVipWinsStrip
                  lastVipWin={lastVipWin}
                  lastCorrectScoreWin={lastCorrectScoreWin}
                  lastCornersBookingsWin={lastCornersBookingsWin}
                  onOpenVipSector={handleOpenVipSector}
                />

                {/* League Filter Bar + Quick VIP Link */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    role="tablist"
                    aria-label="Filter by league"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {leagues.map((league) => {
                      const active = selectedLeague === league;
                      return (
                        <button
                          key={league}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedLeague(league)}
                          className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                            active
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-[#131c31] text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-white'
                          }`}
                        >
                          {league}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('vip')}
                    className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-amber-400 transition-colors hover:text-amber-300 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-md px-1"
                  >
                    <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View {vipTips.length} VIP Picks</span>
                  </button>
                </div>

                {/* Match Cards Feed */}
                <section aria-label="Free daily tips" className="space-y-3.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
                    <h2 className="font-display text-2xl font-bold tracking-wide text-slate-100">
                      Free Selection
                    </h2>
                    <span className="text-xs font-medium text-slate-400">
                      (Not guaranteed win)
                    </span>
                  </div>

                  {visibleFreeTips.length === 0 ? (
                    <div className="rounded-xl border border-slate-800/90 bg-[#131c31] p-8 text-center">
                      <p className="text-sm text-slate-400">
                        No free tips available for this league yet.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('manage')}
                        className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                      >
                        Add a Match
                      </button>
                    </div>
                  ) : (
                    visibleFreeTips.map((item) => (
                      <MatchCard
                        key={item.id}
                        tip={item}
                        inSlip={slipIds.includes(item.id)}
                        onToggleSlip={handleToggleSlip}
                      />
                    ))
                  )}
                </section>

                {/* Last Free Winning Selection */}
                <LastWinningSlip record={lastFreeWin} variant="free" />

                {/* Betting Partner Affiliate Buttons */}
                <AffiliateSection
                  affiliates={affiliates}
                  onMissingLink={handleMissingAffiliateLink}
                  onEditLinks={() => setActiveTab('manage')}
                />
              </>
            )}

            {activeTab === 'vip' && (
              <VipSection
                vipTips={vipTips}
                lastVipWin={lastVipWin}
                lastCorrectScoreWin={lastCorrectScoreWin}
                lastCornersBookingsWin={lastCornersBookingsWin}
                settings={settings}
                activeSector={activeVipSector}
                onSectorChange={setActiveVipSector}
                sectorUnlockState={sectorUnlockState}
                unlockedByVisitorSector={unlockedByVisitorSector}
                slipIds={slipIds}
                onToggleSlip={handleToggleSlip}
                onUnlockSectorWithCode={handleUnlockSectorWithCode}
                onRelockVisitorSector={handleRelockVisitorSector}
                onCopyText={handleCopyValue}
              />
            )}

            {activeTab === 'live' && (
              <LiveMatchesView
                matches={displayedLiveMatches}
                simulationRunning={simulationRunning}
                onToggleSimulation={() =>
                  setSimulationRunning((prev) => !prev)
                }
                onResetSimulation={() => {
                  setSimulationRunning(false);
                  setSimLiveMatches(SEED_LIVE_MATCHES);
                  showToast('Preview simulation reset');
                }}
                onOpenVipSector={handleOpenVipSector}
              />
            )}

            {activeTab === 'slip' && (
              <div className="space-y-6">
                <AccumulatorSlip
                  selectedTips={selectedSlipTips}
                  settings={settings}
                  stake={stake}
                  copiedCode={copiedCode}
                  copiedSlip={copiedSlip}
                  onStakeChange={handleStakeChange}
                  onCurrencyChange={handleCurrencyChange}
                  onRemoveTip={handleToggleSlip}
                  onClearSlip={() => setSlipIds([])}
                  onCopyCode={handleCopyCode}
                  onCopySlipText={handleCopySlipText}
                  onSelectAllFree={handleSelectAllFree}
                />
                <AffiliateSection
                  affiliates={affiliates}
                  onMissingLink={handleMissingAffiliateLink}
                  onEditLinks={() => setActiveTab('manage')}
                />
                <MatchAnalysisSection freeTips={freeTips} />
              </div>
            )}

            {activeTab === 'manage' &&
              (isAdminUnlocked ? (
                <ManageTipsView
                  tips={tips}
                  settings={settings}
                  affiliates={affiliates}
                  lastFreeWin={lastFreeWin}
                  lastVipWin={lastVipWin}
                  lastCorrectScoreWin={lastCorrectScoreWin}
                  lastCornersBookingsWin={lastCornersBookingsWin}
                  onAddTip={handleAddTip}
                  onUpdateTip={handleUpdateTip}
                  onDeleteTip={handleDeleteTip}
                  onUpdateSettings={handleUpdateSettings}
                  onUpdateAffiliate={handleUpdateAffiliate}
                  onUpdateFreeWin={setLastFreeWin}
                  onUpdateVipWin={setLastVipWin}
                  onUpdateCorrectScoreWin={setLastCorrectScoreWin}
                  onUpdateCornersBookingsWin={setLastCornersBookingsWin}
                  onResetDefaults={handleResetDefaults}
                  onLockAdmin={handleLockAdmin}
                  member={member}
                  liveMatches={displayedLiveMatches}
                  onSignInAdmin={handleSignInMember}
                  onNotifyLocal={showToast}
                />
              ) : (
                <AdminPinGate onUnlock={handleUnlockAdmin} />
              ))}
          </div>

          {/* STICKY DESKTOP SLIP (shown beside Free Tips) */}
          {activeTab === 'free' && (
            <aside className="lg:sticky lg:top-24">
              <AccumulatorSlip
                selectedTips={selectedSlipTips}
                settings={settings}
                stake={stake}
                copiedCode={copiedCode}
                copiedSlip={copiedSlip}
                onStakeChange={handleStakeChange}
                onCurrencyChange={handleCurrencyChange}
                onRemoveTip={handleToggleSlip}
                onClearSlip={() => setSlipIds([])}
                onCopyCode={handleCopyCode}
                onCopySlipText={handleCopySlipText}
                onSelectAllFree={handleSelectAllFree}
              />
            </aside>
          )}
        </div>

        {activeTab === 'free' && <MatchAnalysisSection freeTips={freeTips} />}
      </main>

      {/* Quiet footer */}
      <footer className="mx-auto mt-14 max-w-6xl border-t border-slate-800/70 px-4 pt-6 text-center text-xs text-slate-500 sm:px-6 sm:text-left">
        <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
          <p>Pro Daily Tips · {todayLabel}</p>
          <p>18+ Only. Please bet responsibly. Tips are for informational purposes.</p>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        slipCount={selectedSlipTips.length}
      />

      {/* Alerts & Member Account Drawer */}
      <NotificationCenter
        open={alertsOpen}
        onClose={() => setAlertsOpen(false)}
        notifications={allNotifications}
        readIds={combinedReadIds}
        member={member}
        authBusy={authBusy}
        authError={authError}
        onSignIn={handleSignInMember}
        onSignOut={handleSignOutMember}
        onMarkRead={handleMarkNotificationRead}
        onMarkAllRead={handleMarkAllNotificationsRead}
        onUpdatePrefs={handleUpdateMemberPrefs}
        onOpenVipSector={handleOpenVipSector}
        onOpenLiveTab={() => setActiveTab('live')}
      />

      {/* First-open Member Registration Modal */}
      {showAuthBanner && !member && (
        <MemberAuthBanner
          busy={authBusy}
          error={authError}
          onSignIn={handleSignInMember}
          onDismiss={handleDismissAuthBanner}
        />
      )}

      {/* Non-blocking Toast Confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-emerald-500/30 bg-[#131c31] px-4 py-2.5 text-xs font-semibold text-slate-100 shadow-lg md:bottom-6"
        >
          <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">{toast}</span>
        </div>
      )}
    </div>
  );
}
