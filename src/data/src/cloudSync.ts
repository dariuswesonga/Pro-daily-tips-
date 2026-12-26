import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AppNotification,
  LiveMatchStat,
  MatchPhase,
  MemberProfile,
  NotificationType,
  VipSector,
} from '../types';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';

function safeId(prefix: string): string {
  const clean = `${prefix}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
  return clean.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
}

function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

function clampInt(val: number, max: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(max, Math.round(val)));
}

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof ts === 'number') return ts;
  return Date.now();
}

export async function signInMemberWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutMember(): Promise<void> {
  await signOut(auth);
}

export async function ensureMemberProfile(user: User): Promise<MemberProfile> {
  const path = `members/${user.uid}`;
  const ref = doc(db, 'members', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: user.uid,
        email: String(data.email ?? user.email ?? ''),
        displayName: String(data.displayName ?? user.displayName ?? 'Member'),
        photoURL: data.photoURL ? String(data.photoURL) : undefined,
        notifyKickoff: Boolean(data.notifyKickoff ?? true),
        notifyHalftimeFulltime: Boolean(data.notifyHalftimeFulltime ?? true),
        notifyNewSelections: Boolean(data.notifyNewSelections ?? true),
        notifyVipWins: Boolean(data.notifyVipWins ?? true),
        browserPushEnabled: Boolean(data.browserPushEnabled ?? false),
      };
    }

    const displayName = clampStr(user.displayName || user.email?.split('@')[0] || 'Member', 100);
    const email = clampStr(user.email || '', 254);
    const photoURL = clampStr(user.photoURL || '', 500);

    const payload: Record<string, unknown> = {
      uid: user.uid,
      email,
      displayName,
      notifyKickoff: true,
      notifyHalftimeFulltime: true,
      notifyNewSelections: true,
      notifyVipWins: true,
      browserPushEnabled: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (photoURL) payload.photoURL = photoURL;

    await setDoc(ref, payload);

    return {
      uid: user.uid,
      email,
      displayName,
      photoURL: photoURL || undefined,
      notifyKickoff: true,
      notifyHalftimeFulltime: true,
      notifyNewSelections: true,
      notifyVipWins: true,
      browserPushEnabled: false,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateMemberPreferences(
  uid: string,
  patch: Partial<
    Pick<
      MemberProfile,
      | 'notifyKickoff'
      | 'notifyHalftimeFulltime'
      | 'notifyNewSelections'
      | 'notifyVipWins'
      | 'browserPushEnabled'
      | 'displayName'
    >
  >
): Promise<void> {
  const path = `members/${uid}`;
  const ref = doc(db, 'members', uid);
  const cleanPatch: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (patch.displayName !== undefined) {
    cleanPatch.displayName = clampStr(patch.displayName, 100) || 'Member';
  }
  if (patch.notifyKickoff !== undefined) {
    cleanPatch.notifyKickoff = Boolean(patch.notifyKickoff);
  }
  if (patch.notifyHalftimeFulltime !== undefined) {
    cleanPatch.notifyHalftimeFulltime = Boolean(patch.notifyHalftimeFulltime);
  }
  if (patch.notifyNewSelections !== undefined) {
    cleanPatch.notifyNewSelections = Boolean(patch.notifyNewSelections);
  }
  if (patch.notifyVipWins !== undefined) {
    cleanPatch.notifyVipWins = Boolean(patch.notifyVipWins);
  }
  if (patch.browserPushEnabled !== undefined) {
    cleanPatch.browserPushEnabled = Boolean(patch.browserPushEnabled);
  }

  try {
    await updateDoc(ref, cleanPatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeNotifications(
  onData: (items: AppNotification[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'notifications';
  const q = query(
    collection(db, path),
    where('isPublic', '==', true),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: AppNotification[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            type: data.type as NotificationType,
            title: String(data.title ?? ''),
            message: String(data.message ?? ''),
            matchLabel: data.matchLabel ? String(data.matchLabel) : undefined,
            sector: data.sector as VipSector | undefined,
            ctaLabel: data.ctaLabel ? String(data.ctaLabel) : undefined,
            createdAtMs: toMillis(data.createdAt),
            source: 'cloud' as const,
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      console.error('Notification listener error:', error);
      if (onError) onError(error);
    }
  );
}

export function subscribeLiveMatches(
  onData: (items: LiveMatchStat[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'liveMatches';
  const q = query(
    collection(db, path),
    where('isPublic', '==', true),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: LiveMatchStat[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          league: String(data.league ?? ''),
          country: data.country ? String(data.country) : undefined,
          phase: (data.phase as MatchPhase) ?? 'upcoming',
          minute: Number(data.minute ?? 0),
          kickoffLabel: String(data.kickoffLabel ?? ''),
          homeTeam: String(data.homeTeam ?? ''),
          awayTeam: String(data.awayTeam ?? ''),
          homeScore: Number(data.homeScore ?? 0),
          awayScore: Number(data.awayScore ?? 0),
          htScore: data.htScore ? String(data.htScore) : undefined,
          homePossession: Number(data.homePossession ?? 50),
          awayPossession: Number(data.awayPossession ?? 50),
          homeShots: Number(data.homeShots ?? 0),
          awayShots: Number(data.awayShots ?? 0),
          homeShotsOnTarget: Number(data.homeShotsOnTarget ?? 0),
          awayShotsOnTarget: Number(data.awayShotsOnTarget ?? 0),
          homeCorners: Number(data.homeCorners ?? 0),
          awayCorners: Number(data.awayCorners ?? 0),
          homeYellowCards: Number(data.homeYellowCards ?? 0),
          awayYellowCards: Number(data.awayYellowCards ?? 0),
          homeRedCards: Number(data.homeRedCards ?? 0),
          awayRedCards: Number(data.awayRedCards ?? 0),
          lineupNote: data.lineupNote ? String(data.lineupNote) : undefined,
          isVipLinked: Boolean(data.isVipLinked),
          source: 'cloud' as const,
        };
      });
      onData(items);
    },
    (error) => {
      console.error('LiveMatches listener error:', error);
      if (onError) onError(error);
    }
  );
}

export function subscribeReadStates(
  uid: string,
  onData: (readIds: Set<string>) => void
): () => void {
  const path = `members/${uid}/inbox`;
  const q = query(
    collection(db, path),
    where('uid', '==', uid),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const readSet = new Set<string>();
      snap.docs.forEach((d) => {
        if (d.data().isRead === true) {
          readSet.add(d.id);
        }
      });
      onData(readSet);
    },
    (error) => {
      console.error('Inbox listener error:', error);
    }
  );
}

export async function markNotificationReadCloud(
  uid: string,
  notifId: string
): Promise<void> {
  const safeNotifId = notifId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  if (!safeNotifId) return;
  const path = `members/${uid}/inbox/${safeNotifId}`;
  const ref = doc(db, 'members', uid, 'inbox', safeNotifId);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, { isRead: true });
    } else {
      await setDoc(ref, {
        uid,
        notificationId: safeNotifId,
        isRead: true,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function broadcastNotificationCloud(input: {
  type: NotificationType;
  title: string;
  message: string;
  matchLabel?: string;
  sector?: VipSector;
  ctaLabel?: string;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in with admin account to broadcast.');

  const id = safeId('notif');
  const path = `notifications/${id}`;
  const payload: Record<string, unknown> = {
    id,
    type: input.type,
    title: clampStr(input.title, 120) || 'Match Update',
    message: clampStr(input.message, 500) || 'Check the app for details.',
    isPublic: true,
    createdByUid: uid,
    createdAt: serverTimestamp(),
  };
  if (input.matchLabel?.trim()) {
    payload.matchLabel = clampStr(input.matchLabel, 140);
  }
  if (input.sector) {
    payload.sector = input.sector;
  }
  if (input.ctaLabel?.trim()) {
    payload.ctaLabel = clampStr(input.ctaLabel, 40);
  }

  try {
    await setDoc(doc(db, 'notifications', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function upsertLiveMatchCloud(
  match: Omit<LiveMatchStat, 'source'>
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in with admin account to update live matches.');

  const cleanId = match.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) || safeId('lm');
  const path = `liveMatches/${cleanId}`;
  const ref = doc(db, 'liveMatches', cleanId);

  try {
    const existing = await getDoc(ref);
    const baseData: Record<string, unknown> = {
      id: cleanId,
      league: clampStr(match.league, 100) || 'Football',
      phase: match.phase,
      minute: clampInt(match.minute, 150),
      kickoffLabel: clampStr(match.kickoffLabel, 60),
      homeTeam: clampStr(match.homeTeam, 80) || 'Home',
      awayTeam: clampStr(match.awayTeam, 80) || 'Away',
      homeScore: clampInt(match.homeScore, 50),
      awayScore: clampInt(match.awayScore, 50),
      homePossession: clampInt(match.homePossession, 100),
      awayPossession: clampInt(match.awayPossession, 100),
      homeShots: clampInt(match.homeShots, 100),
      awayShots: clampInt(match.awayShots, 100),
      homeShotsOnTarget: clampInt(match.homeShotsOnTarget, 100),
      awayShotsOnTarget: clampInt(match.awayShotsOnTarget, 100),
      homeCorners: clampInt(match.homeCorners, 60),
      awayCorners: clampInt(match.awayCorners, 60),
      homeYellowCards: clampInt(match.homeYellowCards, 20),
      awayYellowCards: clampInt(match.awayYellowCards, 20),
      homeRedCards: clampInt(match.homeRedCards, 11),
      awayRedCards: clampInt(match.awayRedCards, 11),
      isVipLinked: Boolean(match.isVipLinked),
      isPublic: true,
      updatedByUid: uid,
      updatedAt: serverTimestamp(),
    };
    if (match.country?.trim()) baseData.country = clampStr(match.country, 60);
    if (match.htScore?.trim()) baseData.htScore = clampStr(match.htScore, 20);
    if (match.lineupNote?.trim()) {
      baseData.lineupNote = clampStr(match.lineupNote, 300);
    }

    if (existing.exists()) {
      await updateDoc(ref, baseData);
    } else {
      await setDoc(ref, { ...baseData, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function triggerBrowserNotification(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  try {
    new Notification(title, { body });
  } catch {
    // Some iframe sandboxes block Notification constructor silently
  }
}

export function isBrowserNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}
