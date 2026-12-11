import type { WeaponId, WeaponRarity } from './weapons';

export enum GamePhase {
  TITLE = 'TITLE',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  DRAFT_CHOICE = 'DRAFT_CHOICE',
  VICTORY = 'VICTORY',
  GAME_OVER = 'GAME_OVER',
}

export enum CharacterState {
  IDLE = 'IDLE',
  WALK = 'WALK',
  ATTACK = 'ATTACK',
  DEATH = 'DEATH',
}

export enum EnemyKind {
  GOBLIN = 'GOBLIN',
  SKELETON = 'SKELETON',
  BRUTE = 'BRUTE',
  STALKER = 'STALKER',
  LANCER = 'LANCER',
  MARKSMAN = 'MARKSMAN',
  BOMBER = 'BOMBER',
  CHARGER = 'CHARGER',
  FROST_MAGE = 'FROST_MAGE',
  SUMMONER = 'SUMMONER',
  LASER_EYE = 'LASER_EYE',
  VOLATILE = 'VOLATILE',
  STAGE_BOSS = 'STAGE_BOSS',
}

export type EnemyBehavior =
  | 'MELEE'
  | 'RUNNER'
  | 'LONG_MELEE'
  | 'SHOOTER'
  | 'BOMBER'
  | 'CHARGER'
  | 'FROST_MAGE'
  | 'SUMMONER'
  | 'LASER_EYE'
  | 'VOLATILE'
  | 'BOSS';

export enum ObstacleKind {
  ROCK = 'ROCK',
  BUSH = 'BUSH',
  TREE = 'TREE',
  PILLAR = 'PILLAR',
  RUIN_WALL = 'RUIN_WALL',
}

export enum PouchKind {
  HEAL = 'HEAL',
  SCORE = 'SCORE',
}

export type BiomeId =
  | 'MEADOW'
  | 'AUTUMN_WOODS'
  | 'FROST_WASTES'
  | 'ASHEN_RUINS'
  | 'CRIMSON_ABYSS';

export type WeatherKind = 'CLEAR' | 'RAIN' | 'SNOW' | 'ASH' | 'MYSTIC';

export type DynamicEventKind = 'AMBUSH' | 'PROTECTED_ZONE' | 'TREASURE_HUNT';

export type GunUpgradeFocus = 'AUTO' | 'FIRE_RATE' | 'PENETRATION';

export const COMBAT_CONFIG = {
  GUN_RANGE: 370,
  GUN_FIRE_INTERVAL: 0.21,
  GUN_SHOT_ANIM_DURATION: 0.14,
  GUN_BULLET_SPEED: 880,
  GUN_BULLET_RADIUS: 4.5,
  GUN_BULLET_DAMAGE: 28,
  GUN_BULLET_MAX_LIFE: 0.62,
  GUN_MAGAZINE_SIZE: 22,
  GUN_RELOAD_DURATION: 0.68,
  GUN_MAX_FIRE_RATE_LEVEL: 6,
  GUN_MAX_PENETRATION_LEVEL: 5,
  PLAYER_MOVE_SPEED: 242,
  PLAYER_RADIUS: 18,
  PLAYER_MAX_HP: 110,
  PLAYER_DEATH_DURATION: 1.15,
  POUCH_HEAL_AMOUNT: 14,
  DASH_COOLDOWN: 3.4,
  DASH_DURATION: 0.22,
  DASH_SPEED_MULT: 2.75,
  OVERDRIVE_DURATION: 6.5,
} as const;

export const GUN_UPGRADE_MILESTONES: number[] = [
  100, 240, 420, 650, 930, 1260, 1650, 2100, 2620, 3200,
];

export interface Vector2 {
  x: number;
  y: number;
}

export interface EnemyConfig {
  kind: EnemyKind;
  behavior: EnemyBehavior;
  labelFa: string;
  labelEn: string;
  radius: number;
  maxHp: number;
  speed: number;
  attackRange: number;
  preferredMinRange?: number;
  attackWindup: number;
  attackSwingDuration: number;
  attackCooldown: number;
  damage: number;
  projectileSpeed?: number;
  blastRadius?: number;
  scoreValue: number;
  deathDuration: number;
}

export interface ObstacleEntity {
  id: number;
  kind: ObstacleKind;
  x: number;
  y: number;
  radius: number;
  solid: boolean;
  rotation: number;
  variant: number;
  swayPhase: number;
  rustle: number;
  length?: number;
  thickness?: number;
}

export interface PlayerEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  facingAngle: number;
  hp: number;
  maxHp: number;
  state: CharacterState;
  stateTime: number;
  walkCycle: number;
  fireCooldown: number;
  shotAnimTimer: number;
  ammoInMag: number;
  magazineSize: number;
  reloading: boolean;
  reloadTimer: number;
  reloadDuration: number;
  invulnerableTimer: number;
  hitFlashTimer: number;
  dashCooldown: number;
  dashTimer: number;
  dashDirX: number;
  dashDirY: number;
  slowTimer: number;
  shieldCharges: number;
  overdriveTimer: number;
  lifestealRatio: number;
  damageMult: number;
  speedMult: number;
  fireRateMult: number;
  pickupRadiusBonus: number;
  bunkerShieldRatio: number;
}

export interface EnemyEntity {
  id: number;
  kind: EnemyKind;
  behavior: EnemyBehavior;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  facingAngle: number;
  hp: number;
  maxHp: number;
  speed: number;
  state: CharacterState;
  stateTime: number;
  walkCycle: number;
  attackTimer: number;
  attackCooldown: number;
  attackApplied: boolean;
  hitFlashTimer: number;
  slowTimer: number;
  elite: boolean;
  isBoss?: boolean;
  bossNameFa?: string;
  telegraphType?: 'SLAM' | 'RING' | 'CHARGE' | 'LASER' | 'NONE';
  telegraphTimer?: number;
  chargeDirX?: number;
  chargeDirY?: number;
  chargeTimer?: number;
  laserAngle?: number;
  summonCooldown?: number;
  scoreValue: number;
  deathTimer: number;
  strafeSign: number;
}

export interface BulletEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  radius: number;
  damage: number;
  pierceLeft: number;
  hitEnemyIds: number[];
  life: number;
  maxLife: number;
  color: string;
  isCrit?: boolean;
  isLaser?: boolean;
}

export interface EnemyProjectileEntity {
  id: number;
  kind: 'BOLT' | 'BOMB' | 'FROST_ORB' | 'BOSS_ORB';
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  radius: number;
  damage: number;
  life: number;
  maxLife: number;
  targetX?: number;
  targetY?: number;
  blastRadius?: number;
  slowDuration?: number;
}

export interface PouchEntity {
  id: number;
  kind: PouchKind;
  x: number;
  y: number;
  radius: number;
  value: number;
  bobPhase: number;
  life: number;
}

export interface TreasureChestEntity {
  id: number;
  x: number;
  y: number;
  radius: number;
  opened: boolean;
  bobPhase: number;
  life: number;
}

export interface BunkerZoneEntity {
  id: number;
  x: number;
  y: number;
  radius: number;
  progress: number;
  completed: boolean;
  life: number;
}

export interface ActiveDynamicEvent {
  kind: DynamicEventKind;
  titleFa: string;
  titleEn: string;
  remainingSeconds: number;
  totalSeconds: number;
  targetX?: number;
  targetY?: number;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale?: number;
}

export interface SlashArcEffect {
  x: number;
  y: number;
  angle: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface ParticleEffect {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface DraftOffer {
  id: string;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  tagFa: string;
  accentColor: string;
}

export interface WeaponHudSlot {
  uid: string;
  weaponId: WeaponId;
  rarity: WeaponRarity;
  level: number;
  nameFa: string;
  nameEn: string;
  color: string;
  isPrimary: boolean;
  cooldownRatio: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  stageId: number;
  stageNameFa: string;
  stageNameEn: string;
  isInfiniteMode: boolean;
  infiniteLoop: number;
  hp: number;
  maxHp: number;
  score: number;
  bestScore: number;
  kills: number;
  killsByKind: Record<EnemyKind, number>;
  eliteAndBossKills: number;
  wave: number;
  elapsedSeconds: number;
  stageDurationSeconds: number;
  ammoInMag: number;
  magazineSize: number;
  reloading: boolean;
  reloadProgress: number;
  fireRateLevel: number;
  penetrationLevel: number;
  bulletPierceCount: number;
  shotsPerSecond: number;
  nextUpgradeScore: number | null;
  preferredUpgrade: GunUpgradeFocus;
  dashCooldownRatio: number;
  dashReady: boolean;
  comboCount: number;
  overdriveRatio: number;
  overdriveActive: boolean;
  biomeId: BiomeId;
  biomeNameFa: string;
  weather: WeatherKind;
  activeEvent: ActiveDynamicEvent | null;
  inBunker: boolean;
  bossActive: boolean;
  bossNameFa: string;
  bossHp: number;
  bossMaxHp: number;
  draftOffers: DraftOffer[];
  weaponSlots: WeaponHudSlot[];
  activePrimaryWeaponIndex: number;
  coinsEarned: number;
  gemsEarned: number;
  treasuresFound: number;
  pouchesCollected: number;
  unlockedAchievementIds: string[];
  sessionUnlockedAchievementIds: string[];
  bannerTextFa: string | null;
  joystickOrigin: Vector2 | null;
  joystickCurrent: Vector2 | null;
}

export interface StageRunRewardSummary {
  stageId: number;
  victory: boolean;
  isInfiniteMode: boolean;
  infiniteLoop: number;
  score: number;
  kills: number;
  killsByKind: Record<EnemyKind, number>;
  eliteAndBossKills: number;
  wave: number;
  elapsedSeconds: number;
  coinsEarned: number;
  gemsEarned: number;
  pouchesCollected: number;
  treasuresFound: number;
  unlockedAchievementIds: string[];
}
