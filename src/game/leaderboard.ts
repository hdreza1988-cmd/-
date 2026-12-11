import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type { AvatarId } from './profile';

export type LeaderboardSortMode = 'OVERALL' | 'INFINITE';

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  avatarId: AvatarId | string;
  bestScore: number;
  bestInfiniteScore: number;
  highestInfiniteStage: number;
  bestWave: number;
  totalKills: number;
  teamPower: number;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface ScoreSubmissionPayload {
  displayName: string;
  avatarId: AvatarId | string;
  bestScore: number;
  bestInfiniteScore: number;
  highestInfiniteStage: number;
  bestWave: number;
  totalKills: number;
  teamPower: number;
}

const LEADERBOARD_COLLECTION = 'leaderboard';

function clampInt(val: number, max = 999999999): number {
  return Math.max(0, Math.min(max, Math.floor(Number.isFinite(val) ? val : 0)));
}

function sanitizeDisplayName(name: string): string {
  const cleaned = name.replace(/[<>{}[\]]/g, '').trim().slice(0, 24);
  return cleaned.length > 0 ? cleaned : 'تفنگدار بی‌نام';
}

export async function fetchPlayerLeaderboardEntry(
  uid: string
): Promise<LeaderboardEntry | null> {
  const path = `${LEADERBOARD_COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(doc(db, LEADERBOARD_COLLECTION, uid));
    if (!snap.exists()) return null;
    return snap.data() as LeaderboardEntry;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function submitBestScoreToLeaderboard(
  payload: ScoreSubmissionPayload
): Promise<LeaderboardEntry | null> {
  const user = auth.currentUser;
  if (!user) return null;

  const path = `${LEADERBOARD_COLLECTION}/${user.uid}`;
  const ref = doc(db, LEADERBOARD_COLLECTION, user.uid);

  let existing: LeaderboardEntry | null = null;
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      existing = snap.data() as LeaderboardEntry;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  const nextBestScore = Math.max(
    clampInt(existing?.bestScore ?? 0),
    clampInt(payload.bestScore)
  );
  const nextInfiniteScore = Math.max(
    clampInt(existing?.bestInfiniteScore ?? 0),
    clampInt(payload.bestInfiniteScore)
  );
  const nextHighestInfiniteStage = Math.max(
    clampInt(existing?.highestInfiniteStage ?? 0, 999),
    clampInt(payload.highestInfiniteStage, 999)
  );
  const nextBestWave = Math.max(
    clampInt(existing?.bestWave ?? 0, 999),
    clampInt(payload.bestWave, 999)
  );
  const nextTotalKills = Math.max(
    clampInt(existing?.totalKills ?? 0, 99999999),
    clampInt(payload.totalKills, 99999999)
  );
  const nextTeamPower = Math.max(
    clampInt(existing?.teamPower ?? 0, 9999999),
    clampInt(payload.teamPower, 9999999)
  );

  const docData: Record<string, unknown> = {
    uid: user.uid,
    displayName: sanitizeDisplayName(payload.displayName),
    avatarId: String(payload.avatarId || 'hero_gunner').slice(0, 32),
    bestScore: nextBestScore,
    bestInfiniteScore: nextInfiniteScore,
    highestInfiniteStage: nextHighestInfiniteStage,
    bestWave: nextBestWave,
    totalKills: nextTotalKills,
    teamPower: nextTeamPower,
    createdAt: existing?.createdAt ?? serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, docData);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }

  return {
    uid: user.uid,
    displayName: docData.displayName as string,
    avatarId: docData.avatarId as string,
    bestScore: nextBestScore,
    bestInfiniteScore: nextInfiniteScore,
    highestInfiniteStage: nextHighestInfiniteStage,
    bestWave: nextBestWave,
    totalKills: nextTotalKills,
    teamPower: nextTeamPower,
  };
}

export async function updateLeaderboardProfileOnly(
  displayName: string,
  avatarId: AvatarId | string
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const existing = await fetchPlayerLeaderboardEntry(user.uid);
  if (!existing) return;
  await submitBestScoreToLeaderboard({
    displayName,
    avatarId,
    bestScore: existing.bestScore,
    bestInfiniteScore: existing.bestInfiniteScore,
    highestInfiniteStage: existing.highestInfiniteStage,
    bestWave: existing.bestWave,
    totalKills: existing.totalKills,
    teamPower: existing.teamPower,
  });
}

export function subscribeGlobalLeaderboard(
  mode: LeaderboardSortMode,
  onData: (entries: LeaderboardEntry[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const orderField = mode === 'INFINITE' ? 'bestInfiniteScore' : 'bestScore';
  const q = query(
    collection(db, LEADERBOARD_COLLECTION),
    orderBy(orderField, 'desc'),
    limit(25)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as LeaderboardEntry);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, LEADERBOARD_COLLECTION);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}
