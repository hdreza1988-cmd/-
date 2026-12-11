export enum WeaponId {
  RIFLE = 'RIFLE',
  SHOTGUN = 'SHOTGUN',
  SMG = 'SMG',
  RAILGUN = 'RAILGUN',
  ORBIT_BLADES = 'ORBIT_BLADES',
  FROST_NOVA = 'FROST_NOVA',
  PLASMA_ORB = 'PLASMA_ORB',
  SHOCK_RING = 'SHOCK_RING',
}

export type WeaponRarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC';

export const RARITY_ORDER: WeaponRarity[] = [
  'COMMON',
  'RARE',
  'EPIC',
  'LEGENDARY',
  'MYTHIC',
];

export const RARITY_META: Record<
  WeaponRarity,
  {
    labelFa: string;
    labelEn: string;
    color: string;
    mult: number;
    borderClass: string;
    bgClass: string;
    textClass: string;
  }
> = {
  COMMON: {
    labelFa: 'معمولی',
    labelEn: 'Common',
    color: '#94a3b8',
    mult: 1,
    borderClass: 'border-slate-500/50',
    bgClass: 'bg-slate-800/70',
    textClass: 'text-slate-300',
  },
  RARE: {
    labelFa: 'کمیاب',
    labelEn: 'Rare',
    color: '#38bdf8',
    mult: 1.24,
    borderClass: 'border-sky-500/60',
    bgClass: 'bg-sky-950/60',
    textClass: 'text-sky-300',
  },
  EPIC: {
    labelFa: 'حماسی',
    labelEn: 'Epic',
    color: '#c084fc',
    mult: 1.56,
    borderClass: 'border-purple-500/60',
    bgClass: 'bg-purple-950/60',
    textClass: 'text-purple-300',
  },
  LEGENDARY: {
    labelFa: 'افسانه‌ای',
    labelEn: 'Legendary',
    color: '#f59e0b',
    mult: 1.95,
    borderClass: 'border-amber-500/70',
    bgClass: 'bg-amber-950/60',
    textClass: 'text-amber-300',
  },
  MYTHIC: {
    labelFa: 'اسطوره‌ای',
    labelEn: 'Mythic',
    color: '#fb7185',
    mult: 2.5,
    borderClass: 'border-rose-500/80',
    bgClass: 'bg-rose-950/70',
    textClass: 'text-rose-300',
  },
};

export interface WeaponDef {
  id: WeaponId;
  nameFa: string;
  nameEn: string;
  roleFa: string;
  roleEn: string;
  baseDamage: number;
  baseCooldown: number;
  basePierce: number;
  baseCount: number;
  baseSpeed: number;
  baseRange: number;
  spreadAngle: number;
  color: string;
  glowColor: string;
  isAutoOrbit?: boolean;
  shopPriceCoins: number;
  shopPriceGems: number;
}

export const WEAPON_DEFS: Record<WeaponId, WeaponDef> = {
  [WeaponId.RIFLE]: {
    id: WeaponId.RIFLE,
    nameFa: 'تفنگ تک‌تیرانداز',
    nameEn: 'Marksman Rifle',
    roleFa: 'تعادل دقیق، برد بلند و نفوذ مطمئن',
    roleEn: 'Balanced range and reliable piercing rounds',
    baseDamage: 28,
    baseCooldown: 0.22,
    basePierce: 1,
    baseCount: 1,
    baseSpeed: 880,
    baseRange: 380,
    spreadAngle: 0.04,
    color: '#fbbf24',
    glowColor: 'rgba(251, 191, 36, 0.45)',
    shopPriceCoins: 180,
    shopPriceGems: 0,
  },
  [WeaponId.SHOTGUN]: {
    id: WeaponId.SHOTGUN,
    nameFa: 'شاتگان طوفان‌کوب',
    nameEn: 'Stormbreaker Shotgun',
    roleFa: 'پخش ۵ گلوله با قدرت تخریب نزدیک',
    roleEn: '5-pellet spread for close crowd control',
    baseDamage: 18,
    baseCooldown: 0.62,
    basePierce: 1,
    baseCount: 5,
    baseSpeed: 760,
    baseRange: 270,
    spreadAngle: 0.42,
    color: '#fb923c',
    glowColor: 'rgba(251, 146, 60, 0.45)',
    shopPriceCoins: 320,
    shopPriceGems: 0,
  },
  [WeaponId.SMG]: {
    id: WeaponId.SMG,
    nameFa: 'رگبار سریع سایه',
    nameEn: 'Shadow Rapid SMG',
    roleFa: 'آتش بسیار سریع برای پاکسازی موج‌ها',
    roleEn: 'Ultra-high fire rate for swarm clearing',
    baseDamage: 15,
    baseCooldown: 0.11,
    basePierce: 1,
    baseCount: 1,
    baseSpeed: 910,
    baseRange: 330,
    spreadAngle: 0.14,
    color: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.45)',
    shopPriceCoins: 380,
    shopPriceGems: 0,
  },
  [WeaponId.RAILGUN]: {
    id: WeaponId.RAILGUN,
    nameFa: 'ریل‌گان پلاسما',
    nameEn: 'Plasma Railgun',
    roleFa: 'پرتو نافذ سنگین که از چند دشمن عبور می‌کند',
    roleEn: 'Heavy piercing beam penetrating entire lines',
    baseDamage: 68,
    baseCooldown: 0.92,
    basePierce: 4,
    baseCount: 1,
    baseSpeed: 1220,
    baseRange: 500,
    spreadAngle: 0.01,
    color: '#22d3ee',
    glowColor: 'rgba(34, 211, 238, 0.55)',
    shopPriceCoins: 0,
    shopPriceGems: 25,
  },
  [WeaponId.ORBIT_BLADES]: {
    id: WeaponId.ORBIT_BLADES,
    nameFa: 'تیغه‌های مداری',
    nameEn: 'Orbiting Blades',
    roleFa: 'تیغه‌های چرخان خودکار گرداگرد قهرمان',
    roleEn: 'Spinning blades slicing nearby enemies automatically',
    baseDamage: 24,
    baseCooldown: 0.55,
    basePierce: 99,
    baseCount: 3,
    baseSpeed: 0,
    baseRange: 96,
    spreadAngle: 0,
    color: '#a78bfa',
    glowColor: 'rgba(167, 139, 250, 0.45)',
    isAutoOrbit: true,
    shopPriceCoins: 420,
    shopPriceGems: 0,
  },
  [WeaponId.FROST_NOVA]: {
    id: WeaponId.FROST_NOVA,
    nameFa: 'ستاره یخبندان',
    nameEn: 'Frost Nova Pulse',
    roleFa: 'پالس یخی محیطی با کندکردن دشمنان',
    roleEn: 'Chilling pulse slowing nearby hordes',
    baseDamage: 30,
    baseCooldown: 1.55,
    basePierce: 99,
    baseCount: 1,
    baseSpeed: 0,
    baseRange: 175,
    spreadAngle: 0,
    color: '#67e8f9',
    glowColor: 'rgba(103, 232, 249, 0.45)',
    isAutoOrbit: true,
    shopPriceCoins: 460,
    shopPriceGems: 0,
  },
  [WeaponId.PLASMA_ORB]: {
    id: WeaponId.PLASMA_ORB,
    nameFa: 'گوی پلاسمای تعقیبگر',
    nameEn: 'Seeker Plasma Orb',
    roleFa: 'شلیک گوی‌های انرژی با موج انفجار',
    roleEn: 'Heavy energy orbs exploding on impact',
    baseDamage: 46,
    baseCooldown: 0.78,
    basePierce: 2,
    baseCount: 2,
    baseSpeed: 640,
    baseRange: 400,
    spreadAngle: 0.25,
    color: '#f472b6',
    glowColor: 'rgba(244, 114, 182, 0.45)',
    shopPriceCoins: 0,
    shopPriceGems: 20,
  },
  [WeaponId.SHOCK_RING]: {
    id: WeaponId.SHOCK_RING,
    nameFa: 'حلقه رعدآسا',
    nameEn: 'Thunder Shock Ring',
    roleFa: 'موج الکترومغناطیسی دافع برای شکست محاصره',
    roleEn: 'Electromagnetic shockwave breaking encirclements',
    baseDamage: 38,
    baseCooldown: 1.4,
    basePierce: 99,
    baseCount: 1,
    baseSpeed: 0,
    baseRange: 155,
    spreadAngle: 0,
    color: '#fde047',
    glowColor: 'rgba(253, 224, 71, 0.45)',
    isAutoOrbit: true,
    shopPriceCoins: 0,
    shopPriceGems: 30,
  },
};

export interface OwnedWeapon {
  uid: string;
  weaponId: WeaponId;
  rarity: WeaponRarity;
  level: number;
  equipped: boolean;
  isPrimary?: boolean;
}

export interface ComputedWeaponStats {
  damage: number;
  cooldown: number;
  pierce: number;
  count: number;
  speed: number;
  range: number;
  powerScore: number;
}

export function computeWeaponStats(
  weaponId: WeaponId,
  rarity: WeaponRarity,
  level: number
): ComputedWeaponStats {
  const def = WEAPON_DEFS[weaponId];
  const rMult = RARITY_META[rarity].mult;
  const lvlMult = 1 + (Math.max(1, level) - 1) * 0.16;
  const damage = Math.round(def.baseDamage * rMult * lvlMult);
  const cooldown = Number(
    Math.max(0.07, def.baseCooldown / (1 + (Math.max(1, level) - 1) * 0.045)).toFixed(3)
  );
  const rarityIdx = RARITY_ORDER.indexOf(rarity);
  const pierce =
    def.basePierce +
    (rarityIdx >= 2 ? 1 : 0) +
    (rarityIdx >= 4 ? 1 : 0) +
    (level >= 5 ? 1 : 0);
  const count =
    def.baseCount +
    (def.id === WeaponId.SHOTGUN && rarityIdx >= 2 ? 2 : 0) +
    (def.id === WeaponId.ORBIT_BLADES && rarityIdx >= 1 ? Math.min(3, rarityIdx) : 0) +
    (def.id === WeaponId.RIFLE && rarityIdx >= 3 ? 1 : 0);
  const speed = Math.round(def.baseSpeed * (1 + rarityIdx * 0.05));
  const range = Math.round(def.baseRange * (1 + rarityIdx * 0.06));
  const dps = (damage * Math.max(1, count)) / Math.max(0.1, cooldown);
  const powerScore = Math.round(dps * (1 + pierce * 0.12) + level * 14);
  return { damage, cooldown, pierce, count, speed, range, powerScore };
}

export function getNextRarity(rarity: WeaponRarity): WeaponRarity | null {
  const idx = RARITY_ORDER.indexOf(rarity);
  if (idx < 0 || idx >= RARITY_ORDER.length - 1) return null;
  return RARITY_ORDER[idx + 1];
}

export function createStarterWeapons(): OwnedWeapon[] {
  return [
    {
      uid: 'starter_rifle_01',
      weaponId: WeaponId.RIFLE,
      rarity: 'COMMON',
      level: 1,
      equipped: true,
      isPrimary: true,
    },
    {
      uid: 'starter_orbit_02',
      weaponId: WeaponId.ORBIT_BLADES,
      rarity: 'RARE',
      level: 1,
      equipped: true,
      isPrimary: false,
    },
  ];
}
