import {
  AffiliatePartner,
  AppSettings,
  CurrencySymbol,
  MatchTip,
  WinningSlipRecord,
} from '../types';

export const STORAGE_KEY = 'pro_daily_tips_state_v9';
export const LEGACY_STORAGE_KEYS = [
  'pro_daily_tips_state_v8',
  'pro_daily_tips_state_v7',
  'pro_daily_tips_state_v6',
  'pro_daily_tips_state_v5',
  'pro_daily_tips_state_v4',
  'pro_daily_tips_state_v3',
  'pro_daily_tips_state_v2',
  'pro_daily_tips_state_v1',
];

export const HERO_IMAGE_URL = '/src/assets/images/hero_stadium_night_1797915591022.jpg';
export const VIP_IMAGE_URL = '/src/assets/images/vip_stadium_gold_1797915588596.jpg';

export const CURRENCIES: CurrencySymbol[] = ['$', '£', '€', '₦', '₵', 'KSh'];

export const DEFAULT_AFFILIATES: AffiliatePartner[] = [
  {
    id: 'aff-mozzart',
    name: 'Mozzart Bet',
    bonus: 'Join & Bet Now',
    link: '#',
    bgColor: '#1d4ed8',
    textColor: '#ffffff',
  },
  {
    id: 'aff-betika',
    name: 'Betika',
    bonus: 'Fast Payouts',
    link: '#',
    bgColor: '#facc15',
    textColor: '#0f172a',
  },
  {
    id: 'aff-sportpesa',
    name: 'SportPesa',
    bonus: 'Top Odds',
    link: '#',
    bgColor: '#0284c7',
    textColor: '#ffffff',
  },
  {
    id: 'aff-1xbet',
    name: '1xBet',
    bonus: '200% First Deposit',
    link: '#',
    bgColor: '#16a34a',
    textColor: '#ffffff',
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  bookingCode: 'BET-96240',
  bookmakerName: 'Main Slip',
  paybillBankName: 'Co-operative Bank',
  paybillNumber: '400200',
  paybillAccountNumber: '25411812880901',
  mpesaNumber: '0118128809',
  mpesaInstructions:
    "Pay KSh 100 via M-Pesa Paybill 400200, Account 25411812880901 (Co-operative Bank), then forward the M-Pesa confirmation SMS to 0118128809 to receive today's VIP Access Code.",
  vipSectorCodes: {
    accumulator: 'VIP26',
    'correct-score': 'VIP27',
    'corners-bookings': 'VIP28',
  },
  vipHeadline: 'VIP Predictions Locked',
  vipDescription:
    'Pay via Co-operative Bank M-Pesa Paybill and forward your M-Pesa confirmation message to receive the access code for your chosen VIP sector.',
  vipLocked: true,
  currency: 'KSh',
  defaultStake: 100,
};

export const DEFAULT_TIPS: MatchTip[] = [
  // Free Tips — Thu Dec 24 & Boxing Day Dec 26, 2026 (4 picks · Combined 6.56 odds · Not guaranteed win)
  {
    id: 'tip-egy-itt-zed',
    league: 'Egypt · Premier League',
    time: 'FT · 2–0',
    match: 'Al-Ittihad Alexandria vs ZED FC',
    tip: 'Under 2.5 Goals',
    odds: 1.55,
    tier: 'free',
    status: 'won',
    note: 'FT 2–0 (HT 0–0). Goals: Wahid 60’, Tony 81’ — Under 2.5 landed.',
  },
  {
    id: 'tip-egy-cer-ahl',
    league: 'Egypt · Premier League',
    time: 'FT · 2–2',
    match: 'Ceramica Cleopatra vs Al Ahly FC',
    tip: 'Away Win (2)',
    odds: 1.52,
    tier: 'free',
    status: 'lost',
    note: 'FT 2–2 (HT 2–0). Al Ahly came back from 2–0 down to draw.',
  },
  {
    id: 'tip-mar-raj-wyd',
    league: 'Morocco · Botola Pro',
    time: 'FT · 2–2',
    match: 'Raja Club Athletic vs Wydad AC',
    tip: 'BTTS (GG)',
    odds: 1.72,
    tier: 'free',
    status: 'won',
    note: 'FT 2–2. Casablanca Derby delivered goals from both sides.',
  },
  {
    id: 'tip-eng-avl-lee',
    league: 'England · Premier League',
    time: 'Sat 15:30 EAT',
    match: 'Aston Villa vs Leeds United',
    tip: 'Home Win (1)',
    odds: 1.62,
    tier: 'free',
    status: 'pending',
    note: 'Boxing Day opener after Villa won 2–0 away at Chelsea earlier this week.',
  },

  // VIP Sector 1: 100+ Odds Accumulator (8 selections · Combined 182.34 odds)
  {
    id: 'vip-egy-pet-mod',
    league: 'Egypt · Premier League',
    time: 'FT · 0–1',
    match: 'Petrojet vs Modern Sport FC',
    tip: 'Draw or Away (X2) & Under 3.5',
    odds: 1.92,
    tier: 'vip',
    sector: 'accumulator',
    status: 'won',
  },
  {
    id: 'vip-egy-cer-ahl',
    league: 'Egypt · Premier League',
    time: 'FT · 2–2',
    match: 'Ceramica Cleopatra vs Al Ahly FC',
    tip: 'Away Win (2) & Over 1.5',
    odds: 2.02,
    tier: 'vip',
    sector: 'accumulator',
    status: 'lost',
  },
  {
    id: 'vip-mar-raj-wyd',
    league: 'Morocco · Botola Pro',
    time: 'FT · 2–2',
    match: 'Raja Club Athletic vs Wydad AC',
    tip: 'BTTS (GG) & Over 2.5',
    odds: 2.15,
    tier: 'vip',
    sector: 'accumulator',
    status: 'won',
  },
  {
    id: 'vip-eng-eve-sun',
    league: 'England · Premier League',
    time: 'Sat 18:00 EAT',
    match: 'Everton vs Sunderland',
    tip: 'Home Win (1) & Under 3.5',
    odds: 2.08,
    tier: 'vip',
    sector: 'accumulator',
    status: 'pending',
  },
  {
    id: 'vip-eng-ful-bha',
    league: 'England · Premier League',
    time: 'Sat 18:00 EAT',
    match: 'Fulham vs Brighton & Hove Albion',
    tip: 'BTTS (GG) & Over 2.5',
    odds: 1.88,
    tier: 'vip',
    sector: 'accumulator',
    status: 'pending',
  },
  {
    id: 'vip-eng-hul-liv',
    league: 'England · Premier League',
    time: 'Sat 20:30 EAT',
    match: 'Hull City vs Liverpool',
    tip: 'Away Win (2) & Over 2.5',
    odds: 1.76,
    tier: 'vip',
    sector: 'accumulator',
    status: 'pending',
  },
  {
    id: 'vip-eng-new-mci',
    league: 'England · Premier League',
    time: 'Sat 23:00 EAT',
    match: 'Newcastle United vs Manchester City',
    tip: 'BTTS (GG) & Over 2.5',
    odds: 1.84,
    tier: 'vip',
    sector: 'accumulator',
    status: 'pending',
  },
  {
    id: 'vip-eng-cry-ars',
    league: 'England · Premier League',
    time: 'Sun 22:00 EAT',
    match: 'Crystal Palace vs Arsenal',
    tip: 'Away Win (2) & Over 1.5',
    odds: 1.78,
    tier: 'vip',
    sector: 'accumulator',
    status: 'pending',
  },

  // VIP Sector 2: Correct Score (VIP Only)
  {
    id: 'vip-cs-cer-ahl',
    league: 'Egypt · Premier League',
    time: 'FT · 2–2',
    match: 'Ceramica Cleopatra vs Al Ahly FC',
    tip: 'Correct Score: 1–2',
    odds: 8.5,
    tier: 'vip',
    sector: 'correct-score',
    status: 'lost',
  },
  {
    id: 'vip-cs-raj-wyd',
    league: 'Morocco · Botola Pro',
    time: 'FT · 2–2',
    match: 'Raja Club Athletic vs Wydad AC',
    tip: 'Correct Score: 1–1',
    odds: 6.2,
    tier: 'vip',
    sector: 'correct-score',
    status: 'lost',
  },
  {
    id: 'vip-cs-new-mci',
    league: 'England · Premier League',
    time: 'Sat 23:00 EAT',
    match: 'Newcastle United vs Manchester City',
    tip: 'Correct Score: 2–2',
    odds: 11.5,
    tier: 'vip',
    sector: 'correct-score',
    status: 'pending',
  },
  {
    id: 'vip-cs-cry-ars',
    league: 'England · Premier League',
    time: 'Sun 22:00 EAT',
    match: 'Crystal Palace vs Arsenal',
    tip: 'Correct Score: 0–2',
    odds: 8.0,
    tier: 'vip',
    sector: 'correct-score',
    status: 'pending',
  },

  // VIP Sector 3: Corners & Bookings (VIP Only)
  {
    id: 'vip-cb-raj-wyd',
    league: 'Morocco · Botola Pro',
    time: 'FT · 2–2',
    match: 'Raja Club Athletic vs Wydad AC',
    tip: 'Over 5.5 Cards (Bookings)',
    odds: 1.85,
    tier: 'vip',
    sector: 'corners-bookings',
    status: 'pending',
    note: 'Final disciplinary count pending confirmation.',
  },
  {
    id: 'vip-cb-cer-ahl',
    league: 'Egypt · Premier League',
    time: 'FT · 5 Corners',
    match: 'Ceramica Cleopatra vs Al Ahly FC',
    tip: 'Al Ahly Over 5.5 Corners',
    odds: 1.9,
    tier: 'vip',
    sector: 'corners-bookings',
    status: 'lost',
  },
  {
    id: 'vip-cb-tot-bou',
    league: 'England · Premier League',
    time: 'Sat 18:00 EAT',
    match: 'Tottenham Hotspur vs AFC Bournemouth',
    tip: 'Over 10.5 Corners',
    odds: 1.88,
    tier: 'vip',
    sector: 'corners-bookings',
    status: 'pending',
  },
  {
    id: 'vip-cb-avl-lee',
    league: 'England · Premier League',
    time: 'Sat 15:30 EAT',
    match: 'Aston Villa vs Leeds United',
    tip: 'Over 4.5 Cards (Bookings)',
    odds: 1.95,
    tier: 'vip',
    sector: 'corners-bookings',
    status: 'pending',
  },
];

export const DEFAULT_SLIP_IDS = [
  'tip-egy-itt-zed',
  'tip-egy-cer-ahl',
  'tip-mar-raj-wyd',
  'tip-eng-avl-lee',
];

// Yesterday's settled Free winning selection (Wed Dec 23, 2026 — verified results!)
export const DEFAULT_LAST_FREE_WIN: WinningSlipRecord = {
  dateLabel: 'Yesterday · Dec 23, 2026 · KSA / EGY / MAR',
  bookingCode: 'BET-94821',
  items: [
    {
      id: 'fw-23-1',
      match: 'Al Nassr vs Al Ahli (Saudi Super Cup)',
      pick: 'BTTS (GG)',
      resultScore: 'FT 3–1',
      odds: 1.62,
    },
    {
      id: 'fw-23-2',
      match: 'Zamalek SC vs Tala’ea El-Gaish (Egypt)',
      pick: 'Home Win (1)',
      resultScore: 'FT 1–0',
      odds: 1.58,
    },
    {
      id: 'fw-23-3',
      match: 'FAR Rabat vs Amal Tiznit (Morocco)',
      pick: 'Home Win (1) & Over 1.5',
      resultScore: 'FT 2–0',
      odds: 1.52,
    },
  ],
};

// Yesterday's VIP 100+ Odds winning selection (Dec 22–23, 2026 — verified results!)
export const DEFAULT_LAST_VIP_WIN: WinningSlipRecord = {
  dateLabel: 'Yesterday · Dec 22–23, 2026 · KSA / EGY / MAR / SCO',
  bookingCode: 'VIP-62390',
  items: [
    {
      id: 'vw-23-1',
      match: 'Al Nassr vs Al Ahli (Saudi Arabia)',
      pick: 'Home Win (1) & BTTS',
      resultScore: 'FT 3–1',
      odds: 2.85,
    },
    {
      id: 'vw-23-2',
      match: 'Al Masry vs El Gouna (Egypt)',
      pick: 'Home Win (1) & Over 3.5',
      resultScore: 'FT 5–2',
      odds: 2.95,
    },
    {
      id: 'vw-23-3',
      match: 'FAR Rabat vs Amal Tiznit (Morocco)',
      pick: 'Home Win (1) & Clean Sheet',
      resultScore: 'FT 2–0',
      odds: 2.1,
    },
    {
      id: 'vw-23-4',
      match: 'Zamalek SC vs Tala’ea El-Gaish (Egypt)',
      pick: 'Home Win (1) & Under 2.5',
      resultScore: 'FT 1–0',
      odds: 2.35,
    },
    {
      id: 'vw-23-5',
      match: 'Arbroath vs Inverness CT (Scotland)',
      pick: 'Away Win (2)',
      resultScore: 'FT 0–1',
      odds: 2.15,
    },
    {
      id: 'vw-23-6',
      match: 'Asyut Petroleum vs ENPPI (Egypt)',
      pick: 'Away Win (2) & BTTS',
      resultScore: 'FT 1–2',
      odds: 1.98,
    },
  ],
};

// Yesterday's VIP Correct Score winning selection (Dec 23, 2026 — verified exact scores!)
export const DEFAULT_LAST_CORRECT_SCORE_WIN: WinningSlipRecord = {
  dateLabel: 'Yesterday · Dec 23, 2026 · Correct Score',
  bookingCode: 'CS-44820',
  items: [
    {
      id: 'cs-23-1',
      match: 'Al Nassr vs Al Ahli (Saudi Arabia)',
      pick: 'Correct Score: 3–1',
      resultScore: 'FT 3–1',
      odds: 14.0,
    },
    {
      id: 'cs-23-2',
      match: 'Zamalek SC vs Tala’ea El-Gaish (Egypt)',
      pick: 'Correct Score: 1–0',
      resultScore: 'FT 1–0',
      odds: 6.5,
    },
    {
      id: 'cs-23-3',
      match: 'FAR Rabat vs Amal Tiznit (Morocco)',
      pick: 'Correct Score: 2–0',
      resultScore: 'FT 2–0',
      odds: 7.5,
    },
  ],
};

// Yesterday's VIP Corners & Bookings winning selection (Dec 23, 2026 — editable placeholder stats)
export const DEFAULT_LAST_CORNERS_BOOKINGS_WIN: WinningSlipRecord = {
  dateLabel: 'Yesterday · Dec 23, 2026 · Corners & Bookings',
  bookingCode: 'CB-55910',
  items: [
    {
      id: 'cb-23-1',
      match: 'Al Nassr vs Al Ahli (Saudi Arabia)',
      pick: 'Over 9.5 Corners',
      resultScore: '12 Corners',
      odds: 1.88,
    },
    {
      id: 'cb-23-2',
      match: 'Smouha vs Pyramids FC (Egypt)',
      pick: 'Over 4.5 Cards (Bookings)',
      resultScore: '6 Cards',
      odds: 1.92,
    },
    {
      id: 'cb-23-3',
      match: 'Arbroath vs Inverness CT (Scotland)',
      pick: 'Over 9.5 Corners',
      resultScore: '11 Corners',
      odds: 1.95,
    },
    {
      id: 'cb-23-4',
      match: 'Al Masry vs El Gouna (Egypt)',
      pick: 'Over 3.5 Cards (Bookings)',
      resultScore: '5 Cards',
      odds: 1.8,
    },
  ],
};

export function formatDisplayDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function sanitizeExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return 'https://wa.me';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}
