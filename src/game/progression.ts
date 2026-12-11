import {
  computeWeaponStats,
  createStarterWeapons,
  getNextRarity,
  RARITY_ORDER,
  WEAPON_DEFS,
  WeaponId,
  type OwnedWeapon,
  type WeaponRarity,
} from './weapons';

export type CrateKind = 'SUPPLY' | 'MYTHIC';

export interface PlayerMetaState {
  coins: number;
  gems: number;
  unlockedStage: number;
  clearedStages: number[];
  selectedStageId: number;
  bestScore: number;
  bestInfiniteScore: number;
  highestInfiniteStage: number;
  totalKills: number;
  inventory: OwnedWeapon[];
}

const META_STORAGE_KEY = 'boundless_gunner_meta_v2';
const LEGACY_BEST_SCORE_KEY = 'boundless_swordsman_best_score';

function createInitialMeta(): PlayerMetaState {
  let legacyBest = 0;
  try {
    const rawBest = localStorage.getItem(LEGACY_BEST_SCORE_KEY);
    if (rawBest) legacyBest = Math.max(0, Number(rawBest) || 0);
  } catch {
    // ignore
  }
  return {
    coins: 260,
    gems: 20,
    unlockedStage: 1,
    clearedStages: [],
    selectedStageId: 1,
    bestScore: legacyBest,
    bestInfiniteScore: 0,
    highestInfiniteStage: 0,
    totalKills: 0,
    inventory: createStarterWeapons(),
  };
}

export function loadMetaState(): PlayerMetaState {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return createInitialMeta();
    const parsed = JSON.parse(raw) as Partial<PlayerMetaState>;
    const inv =
      Array.isArray(parsed.inventory) && parsed.inventory.length > 0
        ? parsed.inventory.filter(
            (w): w is OwnedWeapon =>
              Boolean(w && typeof w.uid === 'string' && WEAPON_DEFS[w.weaponId])
          )
        : createStarterWeapons();
    if (!inv.some((w) => w.equipped)) {
      inv[0].equipped = true;
    }
    if (!inv.some((w) => w.equipped && w.isPrimary)) {
      const firstEq = inv.find((w) => w.equipped) ?? inv[0];
      firstEq.isPrimary = true;
    }
    return {
      coins: Math.max(0, Number(parsed.coins ?? 260)),
      gems: Math.max(0, Number(parsed.gems ?? 20)),
      unlockedStage: Math.max(1, Number(parsed.unlockedStage ?? 1)),
      clearedStages: Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [],
      selectedStageId:
        typeof parsed.selectedStageId === 'number' ? parsed.selectedStageId : 1,
      bestScore: Math.max(0, Number(parsed.bestScore ?? 0)),
      bestInfiniteScore: Math.max(0, Number(parsed.bestInfiniteScore ?? 0)),
      highestInfiniteStage: Math.max(0, Number(parsed.highestInfiniteStage ?? 0)),
      totalKills: Math.max(0, Number(parsed.totalKills ?? 0)),
      inventory: inv,
    };
  } catch {
    return createInitialMeta();
  }
}

export function saveMetaState(meta: PlayerMetaState): void {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
    localStorage.setItem(LEGACY_BEST_SCORE_KEY, String(meta.bestScore));
  } catch {
    // ignore
  }
}

export function getEquippedWeapons(meta: PlayerMetaState): OwnedWeapon[] {
  const eq = meta.inventory.filter((w) => w.equipped);
  if (eq.length === 0 && meta.inventory.length > 0) {
    return [meta.inventory[0]];
  }
  return [...eq].sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0));
}

export function getTotalTeamPower(meta: PlayerMetaState): number {
  return getEquippedWeapons(meta).reduce((sum, w) => {
    const st = computeWeaponStats(w.weaponId, w.rarity, w.level);
    return sum + st.powerScore;
  }, 0);
}

function makeWeaponUid(): string {
  return `wpn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function buyDirectWeapon(
  meta: PlayerMetaState,
  weaponId: WeaponId
): { next: PlayerMetaState; dropped: OwnedWeapon } | null {
  const def = WEAPON_DEFS[weaponId];
  if (!def) return null;
  if (def.shopPriceCoins > 0 && meta.coins < def.shopPriceCoins) return null;
  if (def.shopPriceGems > 0 && meta.gems < def.shopPriceGems) return null;
  const dropped: OwnedWeapon = {
    uid: makeWeaponUid(),
    weaponId,
    rarity: def.shopPriceGems > 0 ? 'RARE' : 'COMMON',
    level: 1,
    equipped: false,
    isPrimary: false,
  };
  return {
    next: {
      ...meta,
      coins: meta.coins - def.shopPriceCoins,
      gems: meta.gems - def.shopPriceGems,
      inventory: [dropped, ...meta.inventory],
    },
    dropped,
  };
}

export function openWeaponCrate(
  meta: PlayerMetaState,
  crate: CrateKind
): { next: PlayerMetaState; dropped: OwnedWeapon } | null {
  const allWeaponIds = Object.values(WeaponId);
  if (crate === 'SUPPLY') {
    const costCoins = 160;
    if (meta.coins < costCoins) return null;
    const roll = Math.random();
    const rarity: WeaponRarity =
      roll < 0.56 ? 'COMMON' : roll < 0.88 ? 'RARE' : 'EPIC';
    const weaponId = allWeaponIds[Math.floor(Math.random() * allWeaponIds.length)];
    const dropped: OwnedWeapon = {
      uid: makeWeaponUid(),
      weaponId,
      rarity,
      level: 1,
      equipped: false,
      isPrimary: false,
    };
    return {
      next: {
        ...meta,
        coins: meta.coins - costCoins,
        inventory: [dropped, ...meta.inventory],
      },
      dropped,
    };
  }

  const costGems = 18;
  if (meta.gems < costGems) return null;
  const roll = Math.random();
  const rarity: WeaponRarity =
    roll < 0.45 ? 'RARE' : roll < 0.82 ? 'EPIC' : roll < 0.96 ? 'LEGENDARY' : 'MYTHIC';
  const weaponId = allWeaponIds[Math.floor(Math.random() * allWeaponIds.length)];
  const dropped: OwnedWeapon = {
    uid: makeWeaponUid(),
    weaponId,
    rarity,
    level: 1,
    equipped: false,
    isPrimary: false,
  };
  return {
    next: {
      ...meta,
      gems: meta.gems - costGems,
      inventory: [dropped, ...meta.inventory],
    },
    dropped,
  };
}

export function upgradeOwnedWeapon(
  meta: PlayerMetaState,
  uid: string
): PlayerMetaState | null {
  const target = meta.inventory.find((w) => w.uid === uid);
  if (!target || target.level >= 25) return null;
  const cost = 55 + target.level * 35 + RARITY_ORDER.indexOf(target.rarity) * 40;
  if (meta.coins < cost) return null;
  return {
    ...meta,
    coins: meta.coins - cost,
    inventory: meta.inventory.map((w) =>
      w.uid === uid ? { ...w, level: w.level + 1 } : w
    ),
  };
}

export function toggleEquipWeapon(
  meta: PlayerMetaState,
  uid: string
): PlayerMetaState {
  const target = meta.inventory.find((w) => w.uid === uid);
  if (!target) return meta;
  const equipped = meta.inventory.filter((w) => w.equipped);
  if (target.equipped) {
    if (equipped.length <= 1) return meta;
    const remaining = equipped.filter((w) => w.uid !== uid);
    const nextPrimaryUid =
      target.isPrimary && remaining.length > 0 ? remaining[0].uid : null;
    return {
      ...meta,
      inventory: meta.inventory.map((w) => {
        if (w.uid === uid) return { ...w, equipped: false, isPrimary: false };
        if (nextPrimaryUid && w.uid === nextPrimaryUid) {
          return { ...w, isPrimary: true };
        }
        return w;
      }),
    };
  }
  if (equipped.length >= 4) return meta;
  return {
    ...meta,
    inventory: meta.inventory.map((w) =>
      w.uid === uid ? { ...w, equipped: true } : w
    ),
  };
}

export function setPrimaryWeapon(
  meta: PlayerMetaState,
  uid: string
): PlayerMetaState {
  const target = meta.inventory.find((w) => w.uid === uid);
  if (!target) return meta;
  return {
    ...meta,
    inventory: meta.inventory.map((w) => {
      if (w.uid === uid) return { ...w, equipped: true, isPrimary: true };
      return { ...w, isPrimary: false };
    }),
  };
}

export function findMergePairs(inventory: OwnedWeapon[]): Array<[OwnedWeapon, OwnedWeapon]> {
  const pairs: Array<[OwnedWeapon, OwnedWeapon]> = [];
  const used = new Set<string>();
  for (let i = 0; i < inventory.length; i++) {
    const a = inventory[i];
    if (used.has(a.uid) || !getNextRarity(a.rarity)) continue;
    for (let j = i + 1; j < inventory.length; j++) {
      const b = inventory[j];
      if (used.has(b.uid)) continue;
      if (a.weaponId === b.weaponId && a.rarity === b.rarity) {
        pairs.push([a, b]);
        used.add(a.uid);
        used.add(b.uid);
        break;
      }
    }
  }
  return pairs;
}

export function mergeWeapons(
  meta: PlayerMetaState,
  uidA: string,
  uidB: string
): { next: PlayerMetaState; forged: OwnedWeapon } | null {
  if (uidA === uidB) return null;
  const a = meta.inventory.find((w) => w.uid === uidA);
  const b = meta.inventory.find((w) => w.uid === uidB);
  if (!a || !b) return null;
  if (a.weaponId !== b.weaponId || a.rarity !== b.rarity) return null;
  const nextRarity = getNextRarity(a.rarity);
  if (!nextRarity) return null;

  const forged: OwnedWeapon = {
    uid: makeWeaponUid(),
    weaponId: a.weaponId,
    rarity: nextRarity,
    level: Math.max(a.level, b.level),
    equipped: a.equipped || b.equipped,
    isPrimary: Boolean(a.isPrimary || b.isPrimary),
  };

  const remaining = meta.inventory.filter((w) => w.uid !== uidA && w.uid !== uidB);
  return {
    next: {
      ...meta,
      inventory: [forged, ...remaining],
    },
    forged,
  };
}
