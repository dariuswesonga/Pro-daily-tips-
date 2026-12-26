export type TipTier = 'free' | 'vip';

export type VipSector = 'accumulator' | 'correct-score' | 'corners-bookings';

export type MatchStatus = 'pending' | 'won' | 'lost';

export type TabView = 'free' | 'vip' | 'live' | 'slip' | 'manage';

export type CurrencySymbol = '$' | '£' | '€' | '₦' | '₵' | 'KSh';

export type MatchPhase = 'upcoming' | 'lineups' | 'live' | 'ht' | 'ft';

export type NotificationType =
  | 'kickoff'
  | 'lineup'
  | 'selection'
  | 'halftime'
  | 'fulltime'
  | 'vip-win'
  | 'vip-promo';

export interface MatchTip {
  id: string;
  league: string;
  time: string;
  match: string;
  tip: string;
  odds: number;
  tier: TipTier;
  sector?: VipSector;
  status: MatchStatus;
  note?: string;
}

export interface AppSettings {
  bookingCode: string;
  bookmakerName: string;
  paybillBankName: string;
  paybillNumber: string;
  paybillAccountNumber: string;
  mpesaNumber: string;
  mpesaInstructions: string;
  vipSectorCodes: Record<VipSector, string>;
  vipHeadline: string;
  vipDescription: string;
  vipLocked: boolean;
  currency: CurrencySymbol;
  defaultStake: number;
}

export interface AffiliatePartner {
  id: string;
  name: string;
  bonus: string;
  link: string;
  bgColor: string;
  textColor: string;
}

export interface WinningSelectionItem {
  id: string;
  match: string;
  pick: string;
  resultScore: string;
  odds: number;
}

export interface WinningSlipRecord {
  dateLabel: string;
  bookingCode: string;
  items: WinningSelectionItem[];
}

export interface StoredAppState {
  tips: MatchTip[];
  settings: AppSettings;
  slipIds: string[];
  affiliates: AffiliatePartner[];
  lastFreeWin: WinningSlipRecord;
  lastVipWin: WinningSlipRecord;
  lastCorrectScoreWin: WinningSlipRecord;
  lastCornersBookingsWin: WinningSlipRecord;
}

export interface MemberProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  notifyKickoff: boolean;
  notifyHalftimeFulltime: boolean;
  notifyNewSelections: boolean;
  notifyVipWins: boolean;
  browserPushEnabled: boolean;
}

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  matchLabel?: string;
  sector?: VipSector;
  ctaLabel?: string;
  createdAtMs: number;
  source: 'cloud' | 'auto';
}

export interface LiveMatchStat {
  id: string;
  league: string;
  country?: string;
  phase: MatchPhase;
  minute: number;
  kickoffLabel: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  htScore?: string;
  homePossession: number;
  awayPossession: number;
  homeShots: number;
  awayShots: number;
  homeShotsOnTarget: number;
  awayShotsOnTarget: number;
  homeCorners: number;
  awayCorners: number;
  homeYellowCards: number;
  awayYellowCards: number;
  homeRedCards: number;
  awayRedCards: number;
  lineupNote?: string;
  isVipLinked: boolean;
  source: 'cloud' | 'seed';
}
