import type { StageRunRewardSummary } from './types';

export interface DailyMissionDef {
  id: string;
  titleFa: string;
  titleEn: string;
  target: number;
  rewardCoins: number;
  rewardGems: number;
}

export interface DailyMissionState {
  dayKey: string;
  progress: Record<string, number>;
  claimedIds: string[];
  dailyBonusClaimed: boolean;
}

export const DAILY_BONUS_GEMS = 25;
export const DAILY_BONUS_TARGET = 4;

export const DAILY_MISSION_DEFS: DailyMissionDef[] = [
  {
    id: 'daily_kills_60',
    titleFa: 'شکار ۶۰ دشمن در میدان نبرد',
    titleEn: 'Defeat 60 enemies in battle',
    target: 60,
    rewardCoins: 140,
    rewardGems: 5,
  },
  {
    id: 'daily_runs_2',
    titleFa: 'انجام ۲ نبرد در هر مرحله',
    titleEn: 'Complete 2 combat runs',
    target: 2,
    rewardCoins: 110,
    rewardGems: 4,
  },
  {
    id: 'daily_elites_3',
    titleFa: 'شکست دادن ۳ دشمن نخبه یا باس',
    titleEn: 'Defeat 3 Elites or Bosses',
    target: 3,
    rewardCoins: 180,
    rewardGems: 8,
  },
  {
    id: 'daily_treasures_2',
    titleFa: 'باز کردن ۲ صندوق گنج یا کیسه شکار',
    titleEn: 'Collect 2 treasures or field pouches',
    target: 2,
    rewardCoins: 120,
    rewardGems: 5,
  },
  {
    id: 'daily_forge_1',
    titleFa: 'ارتقا یا ترکیب یک سلاح در کارگاه',
    titleEn: 'Upgrade or merge a weapon in Arsenal',
    target: 1,
    rewardCoins: 100,
    rewardGems: 6,
  },
];

const DAILY_MISSIONS_KEY = 'boundless_gunner_daily_missions_v1';

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createFreshMissionState(): DailyMissionState {
  return {
    dayKey: getTodayKey(),
    progress: {},
    claimedIds: [],
    dailyBonusClaimed: false,
  };
}

export function ensureCurrentDayMissions(state: DailyMissionState): DailyMissionState {
  const today = getTodayKey();
  if (state.dayKey === today) return state;
  return createFreshMissionState();
}

export function loadDailyMissionState(): DailyMissionState {
  try {
    const raw = localStorage.getItem(DAILY_MISSIONS_KEY);
    if (!raw) return createFreshMissionState();
    const parsed = JSON.parse(raw) as Partial<DailyMissionState>;
    return ensureCurrentDayMissions({
      dayKey: typeof parsed.dayKey === 'string' ? parsed.dayKey : getTodayKey(),
      progress: typeof parsed.progress === 'object' && parsed.progress ? parsed.progress : {},
      claimedIds: Array.isArray(parsed.claimedIds) ? parsed.claimedIds : [],
      dailyBonusClaimed: Boolean(parsed.dailyBonusClaimed),
    });
  } catch {
    return createFreshMissionState();
  }
}

export function saveDailyMissionState(state: DailyMissionState): void {
  try {
    localStorage.setItem(DAILY_MISSIONS_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function applyRunProgressToMissions(
  state: DailyMissionState,
  summary: StageRunRewardSummary
): DailyMissionState {
  const current = ensureCurrentDayMissions(state);
  const nextProgress = { ...current.progress };
  nextProgress.daily_kills_60 = (nextProgress.daily_kills_60 ?? 0) + summary.kills;
  nextProgress.daily_runs_2 = (nextProgress.daily_runs_2 ?? 0) + 1;
  nextProgress.daily_elites_3 =
    (nextProgress.daily_elites_3 ?? 0) + summary.eliteAndBossKills;
  nextProgress.daily_treasures_2 =
    (nextProgress.daily_treasures_2 ?? 0) + summary.treasuresFound + summary.pouchesCollected;
  return {
    ...current,
    progress: nextProgress,
  };
}

export function recordForgeMissionAction(state: DailyMissionState): DailyMissionState {
  const current = ensureCurrentDayMissions(state);
  return {
    ...current,
    progress: {
      ...current.progress,
      daily_forge_1: (current.progress.daily_forge_1 ?? 0) + 1,
    },
  };
}

export function getCompletedMissionsCount(state: DailyMissionState): number {
  const current = ensureCurrentDayMissions(state);
  return DAILY_MISSION_DEFS.filter(
    (def) => (current.progress[def.id] ?? 0) >= def.target
  ).length;
}

export function getClaimableMissionsCount(state: DailyMissionState): number {
  const current = ensureCurrentDayMissions(state);
  let count = DAILY_MISSION_DEFS.filter(
    (def) =>
      (current.progress[def.id] ?? 0) >= def.target &&
      !current.claimedIds.includes(def.id)
  ).length;
  if (
    getCompletedMissionsCount(current) >= DAILY_BONUS_TARGET &&
    !current.dailyBonusClaimed
  ) {
    count += 1;
  }
  return count;
}
