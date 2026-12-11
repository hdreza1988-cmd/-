import { EnemyKind, type HudSnapshot } from './types';

export type AchievementTier = 'BRONZE' | 'SILVER' | 'GOLD';

export type AchievementIconKind =
  | 'CROSSHAIR'
  | 'POUCH'
  | 'SKULL'
  | 'SHIELD'
  | 'FLAME'
  | 'CLOCK'
  | 'CROWN'
  | 'TROPHY';

export interface AchievementDef {
  id: string;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  tier: AchievementTier;
  icon: AchievementIconKind;
  check: (hud: HudSnapshot) => boolean;
}

const ACHIEVEMENTS_STORAGE_KEY = 'boundless_swordsman_achievements_v1';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'FIRST_10_KILLS',
    titleFa: 'نخستین پیروزی',
    titleEn: 'First Blood',
    descFa: 'کشتن ۱۰ دشمن در یک نبرد',
    descEn: 'Eliminate 10 enemies in one run',
    tier: 'BRONZE',
    icon: 'CROSSHAIR',
    check: (hud) => hud.kills >= 10,
  },
  {
    id: 'POUCH_COLLECTOR',
    titleFa: 'شکارچی غنیمت',
    titleEn: 'Loot Hunter',
    descFa: 'جمع‌آوری ۸ کیسه در یک نبرد',
    descEn: 'Collect 8 pouches in a single run',
    tier: 'BRONZE',
    icon: 'POUCH',
    check: (hud) => hud.pouchesCollected >= 8,
  },
  {
    id: 'SLAYER_50',
    titleFa: 'آتش بی‌امان',
    titleEn: 'Relentless Fire',
    descFa: 'کشتن ۵۰ دشمن در یک نبرد',
    descEn: 'Defeat 50 enemies in one run',
    tier: 'SILVER',
    icon: 'SKULL',
    check: (hud) => hud.kills >= 50,
  },
  {
    id: 'BRUTE_HUNTER',
    titleFa: 'غول‌کش',
    titleEn: 'Brute Slayer',
    descFa: 'شکست دادن ۵ غول سنگین',
    descEn: 'Defeat 5 Armored Brutes',
    tier: 'SILVER',
    icon: 'SHIELD',
    check: (hud) => (hud.killsByKind[EnemyKind.BRUTE] ?? 0) >= 5,
  },
  {
    id: 'WAVE_5_SURGE',
    titleFa: 'طوفان‌گذر',
    titleEn: 'Stormwalker',
    descFa: 'رسیدن به موج ۵',
    descEn: 'Reach Wave 5',
    tier: 'SILVER',
    icon: 'FLAME',
    check: (hud) => hud.wave >= 5,
  },
  {
    id: 'SURVIVOR_3M',
    titleFa: 'بازمانده استوار',
    titleEn: 'Steadfast Survivor',
    descFa: 'زنده ماندن به مدت ۳ دقیقه',
    descEn: 'Survive for 3 minutes',
    tier: 'GOLD',
    icon: 'CLOCK',
    check: (hud) => hud.elapsedSeconds >= 180,
  },
  {
    id: 'SLAYER_120',
    titleFa: 'فرمانده میدان',
    titleEn: 'Field Commander',
    descFa: 'کشتن ۱۲۰ دشمن در یک نبرد',
    descEn: 'Defeat 120 enemies in a single run',
    tier: 'GOLD',
    icon: 'CROWN',
    check: (hud) => hud.kills >= 120,
  },
  {
    id: 'LEGEND_2000',
    titleFa: 'افسانه بی‌کران',
    titleEn: 'Boundless Legend',
    descFa: 'ثبت امتیاز ۲۰۰۰ یا بیشتر',
    descEn: 'Score 2,000+ points in one run',
    tier: 'GOLD',
    icon: 'TROPHY',
    check: (hud) => hud.score >= 2000,
  },
];

export function loadUnlockedAchievements(): string[] {
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(ACHIEVEMENTS.map((a) => a.id));
    return parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id));
  } catch {
    return [];
  }
}

export function saveUnlockedAchievements(ids: string[]): void {
  try {
    localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // Ignore quota errors
  }
}
