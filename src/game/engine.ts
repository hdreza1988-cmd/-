import { ACHIEVEMENTS, loadUnlockedAchievements, saveUnlockedAchievements } from './achievements';
import { gameAudio } from './audio';
import { getBiomeById, getBiomeForWave } from './biomes';
import { renderRadarMinimap } from './minimap';
import type { JoystickMode } from './profile';
import {
  renderBiomeGround,
  renderBullets,
  renderBunkerZones,
  renderEffectsAndText,
  renderEnemy,
  renderEnemyProjectiles,
  renderObstacle,
  renderPlayer,
  renderPouches,
  renderTreasureChests,
  renderVirtualJoystick,
} from './renderer';
import { getEnemyConfig, getStageById } from './stages';
import {
  CharacterState,
  COMBAT_CONFIG,
  EnemyKind,
  GamePhase,
  GUN_UPGRADE_MILESTONES,
  ObstacleKind,
  PouchKind,
  type ActiveDynamicEvent,
  type BulletEntity,
  type BunkerZoneEntity,
  type DraftOffer,
  type EnemyEntity,
  type EnemyProjectileEntity,
  type FloatingText,
  type GunUpgradeFocus,
  type HudSnapshot,
  type ObstacleEntity,
  type ParticleEffect,
  type PlayerEntity,
  type PouchEntity,
  type SlashArcEffect,
  type StageRunRewardSummary,
  type TreasureChestEntity,
  type Vector2,
  type WeaponHudSlot,
} from './types';
import { computeWeaponStats, WEAPON_DEFS, WeaponId, type OwnedWeapon } from './weapons';
import { WeatherSystem } from './weather';
import { ProceduralWorld } from './world';

const EMPTY_KILLS: Record<EnemyKind, number> = {
  [EnemyKind.GOBLIN]: 0,
  [EnemyKind.SKELETON]: 0,
  [EnemyKind.BRUTE]: 0,
  [EnemyKind.STALKER]: 0,
  [EnemyKind.LANCER]: 0,
  [EnemyKind.MARKSMAN]: 0,
  [EnemyKind.BOMBER]: 0,
  [EnemyKind.CHARGER]: 0,
  [EnemyKind.FROST_MAGE]: 0,
  [EnemyKind.SUMMONER]: 0,
  [EnemyKind.LASER_EYE]: 0,
  [EnemyKind.VOLATILE]: 0,
  [EnemyKind.STAGE_BOSS]: 0,
};

const DRAFT_POOL: DraftOffer[] = [
  {
    id: 'RAPID_FIRE',
    titleFa: 'آتش رگبار توربو',
    titleEn: 'Turbo Fire Rate',
    descFa: '+۲۰٪ سرعت شلیک تمام سلاح‌ها',
    descEn: '+20% fire rate for all weapons',
    tagFa: 'حمله',
    accentColor: '#fbbf24',
  },
  {
    id: 'HEAVY_CALIBER',
    titleFa: 'کالیبر سنگین نفوذگر',
    titleEn: 'Heavy Caliber',
    descFa: '+۲۵٪ قدرت آسیب گلوله‌ها',
    descEn: '+25% bullet damage',
    tagFa: 'آسیب',
    accentColor: '#f87171',
  },
  {
    id: 'VAMPIRIC_ROUNDS',
    titleFa: 'فشنگ جذب حیات',
    titleEn: 'Vampiric Rounds',
    descFa: 'بازیابی ۳٪ از آسیب واردشده به عنوان جان',
    descEn: 'Heal 3% of damage dealt',
    tagFa: 'بقا',
    accentColor: '#34d399',
  },
  {
    id: 'TITAN_VITALITY',
    titleFa: 'زره تایتان',
    titleEn: 'Titan Armor',
    descFa: '+۳۵ حداکثر جان و شفای ۴۰ جان فوری',
    descEn: '+35 Max HP & heal 40 HP',
    tagFa: 'دفاع',
    accentColor: '#38bdf8',
  },
  {
    id: 'SWIFT_BOOTS',
    titleFa: 'چکمه‌های بادپیما',
    titleEn: 'Windrunner Boots',
    descFa: '+۱۵٪ سرعت حرکت و کاهش زمان Dash',
    descEn: '+15% move speed & faster Dash',
    tagFa: 'چابکی',
    accentColor: '#a78bfa',
  },
  {
    id: 'MAGNET_CORE',
    titleFa: 'هسته مغناطیسی غنیمت',
    titleEn: 'Loot Magnet Core',
    descFa: '+۱۲۰ شعاع جذب کیسه‌های شفا و امتیاز',
    descEn: '+120 pickup magnet radius',
    tagFa: 'غنیمت',
    accentColor: '#f472b6',
  },
];

export class SwordsmanGameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudUpdate: (hud: HudSnapshot) => void;
  private onRunComplete?: (summary: StageRunRewardSummary) => void;

  private world = new ProceduralWorld();
  private weather = new WeatherSystem(42);

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedSeconds = 0;
  private hudSyncAccumulator = 0;

  private phase: GamePhase = GamePhase.TITLE;
  private stageId = 1;
  private infiniteLoop = 0;
  private equippedWeapons: OwnedWeapon[] = [];
  private activePrimaryWeaponIndex = 0;
  private weaponCooldowns: number[] = [];

  private player!: PlayerEntity;
  private enemies: EnemyEntity[] = [];
  private bullets: BulletEntity[] = [];
  private enemyProjectiles: EnemyProjectileEntity[] = [];
  private pouches: PouchEntity[] = [];
  private chests: TreasureChestEntity[] = [];
  private bunkers: BunkerZoneEntity[] = [];
  private floatingTexts: FloatingText[] = [];
  private slashArcs: SlashArcEffect[] = [];
  private particles: ParticleEffect[] = [];

  private nextEntityId = 1;
  private score = 0;
  private bestScore = 0;
  private kills = 0;
  private killsByKind: Record<EnemyKind, number> = { ...EMPTY_KILLS };
  private eliteAndBossKills = 0;
  private wave = 1;
  private coinsEarned = 0;
  private gemsEarned = 0;
  private treasuresFound = 0;
  private pouchesCollected = 0;

  private fireRateLevel = 1;
  private penetrationLevel = 1;
  private milestoneIndex = 0;
  private preferredUpgrade: GunUpgradeFocus = 'AUTO';

  private comboCount = 0;
  private comboDecayTimer = 0;
  private overdriveCharge = 0;
  private orbitTime = 0;
  private orbitPulseCooldown = 0;
  private frostPulseCooldown = 0;
  private shockPulseCooldown = 0;

  private spawnTimer = 0.7;
  private eventTimer = 28;
  private chestTimer = 20;
  private bossSpawnedForStage = false;
  private runReported = false;
  private activeEvent: ActiveDynamicEvent | null = null;
  private draftOffers: DraftOffer[] = [];
  private bannerTextFa: string | null = null;
  private bannerTimer = 0;

  private shakeTimer = 0;
  private shakeIntensity = 0;

  private unlockedAchievementIds: string[] = [];
  private sessionUnlockedAchievementIds: string[] = [];

  private joystickMode: JoystickMode = 'DYNAMIC';
  private hapticsEnabled = true;
  private keysPressed = new Set<string>();
  private activePointerId: number | null = null;
  private joystickOrigin: Vector2 | null = null;
  private joystickCurrent: Vector2 | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    onHudUpdate: (hud: HudSnapshot) => void,
    onRunComplete?: (summary: StageRunRewardSummary) => void
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D rendering context');
    }
    this.ctx = context;
    this.onHudUpdate = onHudUpdate;
    this.onRunComplete = onRunComplete;

    try {
      const savedBest = localStorage.getItem('boundless_swordsman_best_score');
      if (savedBest) this.bestScore = Math.max(0, Number(savedBest) || 0);
    } catch {
      // ignore
    }
    this.unlockedAchievementIds = loadUnlockedAchievements();
    this.initPlayer();
  }

  private initPlayer(): void {
    this.player = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      radius: COMBAT_CONFIG.PLAYER_RADIUS,
      facingAngle: 0,
      hp: COMBAT_CONFIG.PLAYER_MAX_HP,
      maxHp: COMBAT_CONFIG.PLAYER_MAX_HP,
      state: CharacterState.IDLE,
      stateTime: 0,
      walkCycle: 0,
      fireCooldown: 0,
      shotAnimTimer: 0,
      ammoInMag: COMBAT_CONFIG.GUN_MAGAZINE_SIZE,
      magazineSize: COMBAT_CONFIG.GUN_MAGAZINE_SIZE,
      reloading: false,
      reloadTimer: 0,
      reloadDuration: COMBAT_CONFIG.GUN_RELOAD_DURATION,
      invulnerableTimer: 0,
      hitFlashTimer: 0,
      dashCooldown: 0,
      dashTimer: 0,
      dashDirX: 1,
      dashDirY: 0,
      slowTimer: 0,
      shieldCharges: 0,
      overdriveTimer: 0,
      lifestealRatio: 0,
      damageMult: 1,
      speedMult: 1,
      fireRateMult: 1,
      pickupRadiusBonus: 0,
      bunkerShieldRatio: 0,
    };
  }

  start(): void {
    this.bindEvents();
    this.resizeCanvas();
    this.emitHud();
    this.lastTimestamp = performance.now();
    const loop = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      this.tick(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.unbindEvents();
  }

  syncMetaContext(
    selectedStageId: number,
    equippedWeapons: OwnedWeapon[],
    _clearedStages: number[]
  ): void {
    this.stageId = selectedStageId;
    if (equippedWeapons.length > 0) {
      this.equippedWeapons = equippedWeapons;
      const primaryIdx = equippedWeapons.findIndex((w) => w.isPrimary);
      this.activePrimaryWeaponIndex = primaryIdx >= 0 ? primaryIdx : 0;
      this.weaponCooldowns = equippedWeapons.map(() => 0);
    }
    this.emitHud();
  }

  setTouchSettings(joystickMode: JoystickMode, hapticsEnabled: boolean): void {
    this.joystickMode = joystickMode;
    this.hapticsEnabled = hapticsEnabled;
  }

  startStageGame(stageId: number, equippedWeapons: OwnedWeapon[]): void {
    gameAudio.unlock();
    this.stageId = stageId;
    this.equippedWeapons =
      equippedWeapons.length > 0
        ? equippedWeapons
        : [
            {
              uid: 'fallback',
              weaponId: WeaponId.RIFLE,
              rarity: 'COMMON',
              level: 1,
              equipped: true,
              isPrimary: true,
            },
          ];
    const primaryIdx = this.equippedWeapons.findIndex((w) => w.isPrimary);
    this.activePrimaryWeaponIndex = primaryIdx >= 0 ? primaryIdx : 0;
    this.weaponCooldowns = this.equippedWeapons.map(() => 0);

    this.world.reset();
    this.initPlayer();

    this.enemies = [];
    this.bullets = [];
    this.enemyProjectiles = [];
    this.pouches = [];
    this.chests = [];
    this.bunkers = [];
    this.floatingTexts = [];
    this.slashArcs = [];
    this.particles = [];

    this.elapsedSeconds = 0;
    this.score = 0;
    this.kills = 0;
    this.killsByKind = { ...EMPTY_KILLS };
    this.eliteAndBossKills = 0;
    this.wave = 1;
    this.infiniteLoop = 0;
    this.coinsEarned = 0;
    this.gemsEarned = 0;
    this.treasuresFound = 0;
    this.pouchesCollected = 0;
    this.fireRateLevel = 1;
    this.penetrationLevel = 1;
    this.milestoneIndex = 0;
    this.comboCount = 0;
    this.comboDecayTimer = 0;
    this.overdriveCharge = 0;
    this.spawnTimer = 0.5;
    this.eventTimer = 26;
    this.chestTimer = 18;
    this.bossSpawnedForStage = false;
    this.runReported = false;
    this.activeEvent = null;
    this.draftOffers = [];
    this.sessionUnlockedAchievementIds = [];
    this.shakeTimer = 0;
    this.shakeIntensity = 0;

    const stage = getStageById(this.stageId);
    this.weather.setWeatherForBiome(stage.biomeId);
    this.showBanner(stage.nameFa, 3.2);
    this.phase = GamePhase.PLAYING;
    this.emitHud();
  }

  togglePause(): void {
    if (this.phase === GamePhase.PLAYING) {
      this.phase = GamePhase.PAUSED;
      this.joystickOrigin = null;
      this.joystickCurrent = null;
      this.emitHud();
    } else if (this.phase === GamePhase.PAUSED) {
      this.phase = GamePhase.PLAYING;
      this.emitHud();
    }
  }

  returnToTitle(): void {
    this.phase = GamePhase.TITLE;
    this.joystickOrigin = null;
    this.joystickCurrent = null;
    this.keysPressed.clear();
    this.emitHud();
  }

  triggerReload(): void {
    if (this.phase !== GamePhase.PLAYING) return;
    if (!this.player.reloading && this.player.ammoInMag < this.player.magazineSize) {
      this.player.reloading = true;
      this.player.reloadTimer = this.player.reloadDuration;
      gameAudio.playReloadStart();
      this.emitHud();
    }
  }

  triggerDash(): void {
    if (this.phase !== GamePhase.PLAYING) return;
    if (this.player.dashCooldown > 0 || this.player.dashTimer > 0) return;

    const moveDir = this.getMoveVector();
    let dx = moveDir.x;
    let dy = moveDir.y;
    if (Math.hypot(dx, dy) < 0.05) {
      dx = Math.cos(this.player.facingAngle);
      dy = Math.sin(this.player.facingAngle);
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }

    this.player.dashDirX = dx;
    this.player.dashDirY = dy;
    this.player.dashTimer = COMBAT_CONFIG.DASH_DURATION;
    this.player.dashCooldown = COMBAT_CONFIG.DASH_COOLDOWN / this.player.speedMult;
    this.player.invulnerableTimer = Math.max(
      this.player.invulnerableTimer,
      COMBAT_CONFIG.DASH_DURATION + 0.08
    );
    this.triggerHaptic(18);
    gameAudio.playWaveUp();
    this.emitHud();
  }

  setPrimaryWeaponIndex(index: number): void {
    if (this.equippedWeapons.length === 0) return;
    const gunIndices = this.equippedWeapons
      .map((w, idx) => (!WEAPON_DEFS[w.weaponId].isAutoOrbit ? idx : -1))
      .filter((idx) => idx >= 0);
    if (gunIndices.length === 0) return;
    const valid = gunIndices.includes(index) ? index : gunIndices[0];
    this.activePrimaryWeaponIndex = valid;
    const chosen = this.equippedWeapons[valid];
    this.showBanner(
      `سلاح فعال: ${WEAPON_DEFS[chosen.weaponId].nameFa}`,
      1.6
    );
    this.triggerHaptic(12);
    this.emitHud();
  }

  cyclePrimaryWeapon(): void {
    if (this.equippedWeapons.length === 0) return;
    const gunIndices = this.equippedWeapons
      .map((w, idx) => (!WEAPON_DEFS[w.weaponId].isAutoOrbit ? idx : -1))
      .filter((idx) => idx >= 0);
    if (gunIndices.length <= 1) return;
    const pos = gunIndices.indexOf(this.activePrimaryWeaponIndex);
    const nextIdx = gunIndices[(pos + 1) % gunIndices.length];
    this.setPrimaryWeaponIndex(nextIdx);
  }

  setPreferredUpgrade(focus: GunUpgradeFocus): void {
    this.preferredUpgrade = focus;
    this.emitHud();
  }

  chooseDraftOffer(offerId: string): void {
    if (this.phase !== GamePhase.DRAFT_CHOICE) return;
    switch (offerId) {
      case 'RAPID_FIRE':
        this.player.fireRateMult += 0.2;
        break;
      case 'HEAVY_CALIBER':
        this.player.damageMult += 0.25;
        break;
      case 'VAMPIRIC_ROUNDS':
        this.player.lifestealRatio += 0.03;
        break;
      case 'TITAN_VITALITY':
        this.player.maxHp += 35;
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 40);
        break;
      case 'SWIFT_BOOTS':
        this.player.speedMult += 0.15;
        break;
      case 'MAGNET_CORE':
        this.player.pickupRadiusBonus += 120;
        break;
    }
    gameAudio.playGunUpgrade('FIRE_RATE');
    this.phase = GamePhase.PLAYING;
    this.draftOffers = [];
    this.emitHud();
  }

  private getPrimaryWeapon(): OwnedWeapon {
    return (
      this.equippedWeapons[this.activePrimaryWeaponIndex] ??
      this.equippedWeapons[0] ?? {
        uid: 'default',
        weaponId: WeaponId.RIFLE,
        rarity: 'COMMON',
        level: 1,
        equipped: true,
        isPrimary: true,
      }
    );
  }

  private triggerScreenShake(intensity: number, duration: number): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  private triggerHaptic(ms: number): void {
    if (!this.hapticsEnabled) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(ms);
      }
    } catch {
      // ignore
    }
  }

  private showBanner(text: string, duration = 2.6): void {
    this.bannerTextFa = text;
    this.bannerTimer = duration;
  }

  private addFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1
  ): void {
    if (this.floatingTexts.length > 42) {
      this.floatingTexts.shift();
    }
    this.floatingTexts.push({
      id: this.nextEntityId++,
      x,
      y,
      vy: -36,
      text,
      color,
      life: 0.72,
      maxLife: 0.72,
      scale,
    });
  }

  private spawnParticles(
    x: number,
    y: number,
    color: string,
    count: number,
    speed = 130
  ): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= 140) break;
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.75);
      const life = 0.25 + Math.random() * 0.25;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        radius: 1.8 + Math.random() * 2.4,
        color,
        life,
        maxLife: life,
      });
    }
  }

  private tick(dt: number): void {
    this.weather.update(dt);
    if (this.phase !== GamePhase.PLAYING) return;

    this.elapsedSeconds += dt;
    this.orbitTime += dt;

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.shakeTimer <= 0) this.shakeIntensity = 0;
    }

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.bannerTextFa = null;
    }

    if (this.comboDecayTimer > 0) {
      this.comboDecayTimer -= dt;
      if (this.comboDecayTimer <= 0) this.comboCount = 0;
    }

    const stage = getStageById(this.stageId);
    const nextWave = Math.max(1, 1 + Math.floor(this.elapsedSeconds / 22));
    if (nextWave !== this.wave) {
      this.wave = nextWave;
      gameAudio.playWaveUp();
      const biome = stage.isInfiniteMode
        ? getBiomeForWave(this.wave)
        : getBiomeById(stage.biomeId);
      this.weather.setWeatherForBiome(biome.id);
      this.showBanner(`موج ${this.wave} · اقلیم ${biome.nameFa}`, 2.6);
      if (stage.isInfiniteMode) {
        this.infiniteLoop = Math.floor((this.wave - 1) / 5);
        if (this.wave % 3 === 0) {
          this.spawnBoss(stage.bossNameFa, stage.bossHp * (1 + this.wave * 0.15));
        }
      }
    }

    const obstacles = this.world.getObstaclesInView(
      this.player.x,
      this.player.y,
      this.canvas.width * 0.65,
      this.canvas.height * 0.65
    );

    this.updatePlayer(dt, obstacles);
    this.updateWeapons(dt, obstacles);
    this.updateSpawning(dt, stage);
    this.updateDynamicEvents(dt);
    this.updateEnemies(dt, obstacles);
    this.updateBullets(dt, obstacles);
    this.updateEnemyProjectiles(dt);
    this.updatePickupsAndChests(dt);
    this.updateEffects(dt);
    this.checkMilestones();
    this.checkAchievements();

    // Check Campaign Boss victory / Stage Timer
    if (!stage.isInfiniteMode && !this.bossSpawnedForStage) {
      if (this.elapsedSeconds >= stage.durationSeconds) {
        this.bossSpawnedForStage = true;
        this.spawnBoss(stage.bossNameFa, stage.bossHp);
      }
    }

    this.hudSyncAccumulator += dt;
    if (this.hudSyncAccumulator >= 0.08) {
      this.hudSyncAccumulator = 0;
      this.emitHud();
    }
  }

  private getMoveVector(): Vector2 {
    let mx = 0;
    let my = 0;
    if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) my -= 1;
    if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) my += 1;
    if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) mx -= 1;
    if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) mx += 1;

    if (this.joystickOrigin && this.joystickCurrent) {
      const dx = this.joystickCurrent.x - this.joystickOrigin.x;
      const dy = this.joystickCurrent.y - this.joystickOrigin.y;
      const d = Math.hypot(dx, dy);
      if (d > 6) {
        const clamped = Math.min(1, d / 40);
        mx += (dx / d) * clamped;
        my += (dy / d) * clamped;
      }
    }
    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    return { x: mx, y: my };
  }

  private updatePlayer(dt: number, obstacles: ObstacleEntity[]): void {
    const p = this.player;
    p.invulnerableTimer = Math.max(0, p.invulnerableTimer - dt);
    p.hitFlashTimer = Math.max(0, p.hitFlashTimer - dt);
    p.shotAnimTimer = Math.max(0, p.shotAnimTimer - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.slowTimer = Math.max(0, p.slowTimer - dt);
    p.overdriveTimer = Math.max(0, p.overdriveTimer - dt);

    if (p.reloading) {
      p.reloadTimer -= dt;
      if (p.reloadTimer <= 0) {
        p.reloading = false;
        p.ammoInMag = p.magazineSize;
        gameAudio.playReloadComplete();
      }
    }

    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      const spd = COMBAT_CONFIG.PLAYER_MOVE_SPEED * COMBAT_CONFIG.DASH_SPEED_MULT * p.speedMult;
      p.vx = p.dashDirX * spd;
      p.vy = p.dashDirY * spd;
      p.state = CharacterState.WALK;
    } else {
      const move = this.getMoveVector();
      const slowMult = p.slowTimer > 0 ? 0.65 : 1;
      const overdriveSpd = p.overdriveTimer > 0 ? 1.18 : 1;
      const spd = COMBAT_CONFIG.PLAYER_MOVE_SPEED * p.speedMult * slowMult * overdriveSpd;
      p.vx = move.x * spd;
      p.vy = move.y * spd;
      if (Math.hypot(p.vx, p.vy) > 10) {
        p.state = CharacterState.WALK;
        p.walkCycle += dt;
        p.facingAngle = Math.atan2(p.vy, p.vx);
      } else {
        p.state = CharacterState.IDLE;
      }
    }

    const nextPos = this.world.resolveCircleObstacles(
      { x: p.x + p.vx * dt, y: p.y + p.vy * dt },
      p.radius,
      obstacles
    );
    p.x = nextPos.x;
    p.y = nextPos.y;
  }

  private findClosestTarget(
    range: number,
    obstacles: ObstacleEntity[],
    requireLos: boolean
  ): EnemyEntity | null {
    let best: EnemyEntity | null = null;
    let bestDist = range;
    for (const e of this.enemies) {
      if (e.state === CharacterState.DEATH) continue;
      const d = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      if (d > bestDist) continue;
      if (requireLos && !this.world.hasLineOfSight(this.player.x, this.player.y, e.x, e.y, obstacles)) {
        continue;
      }
      bestDist = d;
      best = e;
    }
    return best;
  }

  private updateWeapons(dt: number, obstacles: ObstacleEntity[]): void {
    const p = this.player;
    const primary = this.getPrimaryWeapon();
    const pDef = WEAPON_DEFS[primary.weaponId];
    const pStats = computeWeaponStats(primary.weaponId, primary.rarity, primary.level);

    // 1. Primary Firearm (respects magazine & fireRateLevel)
    p.fireCooldown = Math.max(0, p.fireCooldown - dt);
    const rateScale =
      (1 + (this.fireRateLevel - 1) * 0.16) *
      p.fireRateMult *
      (p.overdriveTimer > 0 ? 1.45 : 1);

    const effectiveCooldown = Math.max(0.06, pStats.cooldown / rateScale);
    const target = this.findClosestTarget(pStats.range + 90, obstacles, true);

    if (target && !p.reloading && p.fireCooldown <= 0) {
      const aimAngle = Math.atan2(target.y - p.y, target.x - p.x);
      p.facingAngle = aimAngle;
      this.fireWeaponVolley(pDef.id, pStats, aimAngle, true);
      p.fireCooldown = effectiveCooldown;
      p.shotAnimTimer = COMBAT_CONFIG.GUN_SHOT_ANIM_DURATION;
      p.ammoInMag -= 1;
      gameAudio.playGunshot();
      if (p.ammoInMag <= 0) {
        p.reloading = true;
        p.reloadTimer = p.reloadDuration;
        gameAudio.playReloadStart();
      }
    }

    // 2. Equipped Orbiting & Auto-Pulse Weapons + Support Weapons
    this.orbitPulseCooldown = Math.max(0, this.orbitPulseCooldown - dt);
    this.frostPulseCooldown = Math.max(0, this.frostPulseCooldown - dt);
    this.shockPulseCooldown = Math.max(0, this.shockPulseCooldown - dt);

    for (let i = 0; i < this.equippedWeapons.length; i++) {
      const w = this.equippedWeapons[i];
      const def = WEAPON_DEFS[w.weaponId];
      const st = computeWeaponStats(w.weaponId, w.rarity, w.level);

      if (w.weaponId === WeaponId.ORBIT_BLADES) {
        if (this.orbitPulseCooldown <= 0) {
          const orbitR = 78;
          for (let b = 0; b < st.count; b++) {
            const ang = this.orbitTime * 4.2 + (Math.PI * 2 * b) / st.count;
            const bx = p.x + Math.cos(ang) * orbitR;
            const by = p.y + Math.sin(ang) * orbitR;
            for (const e of this.enemies) {
              if (e.state === CharacterState.DEATH) continue;
              if (Math.hypot(e.x - bx, e.y - by) <= e.radius + 20) {
                this.damageEnemy(e, st.damage * p.damageMult, false);
              }
            }
          }
          this.orbitPulseCooldown = 0.24;
        }
        continue;
      }

      if (w.weaponId === WeaponId.FROST_NOVA) {
        if (this.frostPulseCooldown <= 0) {
          this.slashArcs.push({
            x: p.x,
            y: p.y,
            angle: 0,
            radius: st.range,
            life: 0.35,
            maxLife: 0.35,
            color: '#67e8f9',
          });
          for (const e of this.enemies) {
            if (e.state === CharacterState.DEATH) continue;
            if (Math.hypot(e.x - p.x, e.y - p.y) <= st.range) {
              e.slowTimer = Math.max(e.slowTimer, 2.2);
              this.damageEnemy(e, st.damage * p.damageMult, false);
            }
          }
          this.frostPulseCooldown = st.cooldown;
        }
        continue;
      }

      if (w.weaponId === WeaponId.SHOCK_RING) {
        if (this.shockPulseCooldown <= 0) {
          this.slashArcs.push({
            x: p.x,
            y: p.y,
            angle: Math.PI,
            radius: st.range,
            life: 0.3,
            maxLife: 0.3,
            color: '#fde047',
          });
          for (const e of this.enemies) {
            if (e.state === CharacterState.DEATH) continue;
            const dist = Math.hypot(e.x - p.x, e.y - p.y);
            if (dist <= st.range && dist > 1) {
              e.x += ((e.x - p.x) / dist) * 26;
              e.y += ((e.y - p.y) / dist) * 26;
              this.damageEnemy(e, st.damage * p.damageMult, false);
            }
          }
          this.shockPulseCooldown = st.cooldown;
        }
        continue;
      }

      // Support firearm (secondary equipped guns auto-fire at slower pace)
      if (i !== this.activePrimaryWeaponIndex) {
        this.weaponCooldowns[i] = Math.max(0, (this.weaponCooldowns[i] ?? 0) - dt);
        if (target && this.weaponCooldowns[i] <= 0) {
          const ang = Math.atan2(target.y - p.y, target.x - p.x);
          this.fireWeaponVolley(def.id, st, ang, false);
          this.weaponCooldowns[i] = Math.max(0.25, st.cooldown * 1.35);
        }
      }
    }
  }

  private fireWeaponVolley(
    weaponId: WeaponId,
    stats: ReturnType<typeof computeWeaponStats>,
    aimAngle: number,
    isPrimary: boolean
  ): void {
    const def = WEAPON_DEFS[weaponId];
    const count = stats.count;
    const spread = def.spreadAngle;
    const pierce = stats.pierce + (isPrimary ? this.penetrationLevel - 1 : 0);
    const dmg = Math.round(
      stats.damage *
        this.player.damageMult *
        (this.player.overdriveTimer > 0 ? 1.35 : 1)
    );

    for (let i = 0; i < count; i++) {
      const offset =
        count === 1
          ? (Math.random() - 0.5) * spread
          : (i / (count - 1) - 0.5) * spread;
      const a = aimAngle + offset;
      const life = stats.range / Math.max(300, stats.speed);
      this.bullets.push({
        id: this.nextEntityId++,
        x: this.player.x + Math.cos(a) * 22,
        y: this.player.y + Math.sin(a) * 22,
        vx: Math.cos(a) * stats.speed,
        vy: Math.sin(a) * stats.speed,
        angle: a,
        radius: weaponId === WeaponId.RAILGUN ? 6 : weaponId === WeaponId.PLASMA_ORB ? 7 : 4.5,
        damage: dmg,
        pierceLeft: pierce,
        hitEnemyIds: [],
        life,
        maxLife: life,
        color: def.color,
        isCrit: this.player.overdriveTimer > 0,
        isLaser: weaponId === WeaponId.RAILGUN,
      });
    }
  }

  private updateSpawning(
    dt: number,
    stage: ReturnType<typeof getStageById>
  ): void {
    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;

    const maxEnemies = Math.min(48, Math.round((14 + this.wave * 4) * stage.enemyDensityMult));
    const aliveCount = this.enemies.filter((e) => e.state !== CharacterState.DEATH).length;
    if (aliveCount >= maxEnemies) {
      this.spawnTimer = 0.6;
      return;
    }

    const batch = Math.min(4, 1 + Math.floor(this.wave / 3));
    for (let i = 0; i < batch; i++) {
      const kind = this.pickEnemyKindForWave(stage.id, this.wave);
      this.spawnSingleEnemy(kind, Math.random() < 0.08 + this.wave * 0.012);
    }

    this.spawnTimer = Math.max(0.45, 1.45 - this.wave * 0.075) / stage.enemyDensityMult;
  }

  private pickEnemyKindForWave(stageId: number, wave: number): EnemyKind {
    const r = Math.random();
    if (wave <= 1 && stageId === 1) {
      return r < 0.6 ? EnemyKind.GOBLIN : EnemyKind.SKELETON;
    }
    if (wave === 2 && stageId <= 2) {
      if (r < 0.35) return EnemyKind.GOBLIN;
      if (r < 0.65) return EnemyKind.SKELETON;
      if (r < 0.85) return EnemyKind.STALKER;
      return EnemyKind.MARKSMAN;
    }
    const pool: EnemyKind[] = [
      EnemyKind.GOBLIN,
      EnemyKind.SKELETON,
      EnemyKind.STALKER,
      EnemyKind.LANCER,
      EnemyKind.MARKSMAN,
      EnemyKind.BRUTE,
      EnemyKind.BOMBER,
    ];
    if (wave >= 3 || stageId >= 3) pool.push(EnemyKind.CHARGER, EnemyKind.FROST_MAGE);
    if (wave >= 4 || stageId >= 4) pool.push(EnemyKind.VOLATILE, EnemyKind.SUMMONER);
    if (wave >= 5 || stageId >= 5) pool.push(EnemyKind.LASER_EYE);
    return pool[Math.floor(r * pool.length)];
  }

  private spawnSingleEnemy(
    kind: EnemyKind,
    elite: boolean,
    atX?: number,
    atY?: number
  ): void {
    const cfg = getEnemyConfig(kind);
    const angle = Math.random() * Math.PI * 2;
    const dist = 470 + Math.random() * 140;
    const x = atX ?? this.player.x + Math.cos(angle) * dist;
    const y = atY ?? this.player.y + Math.sin(angle) * dist;

    const waveScale = 1 + (this.wave - 1) * 0.14 + this.stageId * 0.1;
    const eliteMult = elite ? 1.85 : 1;
    const maxHp = Math.round(cfg.maxHp * waveScale * eliteMult);

    this.enemies.push({
      id: this.nextEntityId++,
      kind,
      behavior: cfg.behavior,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: cfg.radius * (elite ? 1.15 : 1),
      facingAngle: Math.atan2(this.player.y - y, this.player.x - x),
      hp: maxHp,
      maxHp,
      speed: cfg.speed * (elite ? 1.08 : 1),
      state: CharacterState.WALK,
      stateTime: 0,
      walkCycle: Math.random() * 6,
      attackTimer: 0,
      attackCooldown: cfg.attackCooldown * Math.random() * 0.6,
      attackApplied: false,
      hitFlashTimer: 0,
      slowTimer: 0,
      elite,
      scoreValue: Math.round(cfg.scoreValue * (elite ? 2.1 : 1)),
      deathTimer: cfg.deathDuration,
      strafeSign: Math.random() < 0.5 ? -1 : 1,
    });
  }

  private spawnBoss(nameFa: string, hp: number): void {
    const cfg = getEnemyConfig(EnemyKind.STAGE_BOSS);
    const angle = Math.random() * Math.PI * 2;
    const x = this.player.x + Math.cos(angle) * 420;
    const y = this.player.y + Math.sin(angle) * 420;
    this.enemies.push({
      id: this.nextEntityId++,
      kind: EnemyKind.STAGE_BOSS,
      behavior: 'BOSS',
      x,
      y,
      vx: 0,
      vy: 0,
      radius: cfg.radius,
      facingAngle: Math.atan2(this.player.y - y, this.player.x - x),
      hp: Math.round(hp),
      maxHp: Math.round(hp),
      speed: cfg.speed,
      state: CharacterState.WALK,
      stateTime: 0,
      walkCycle: 0,
      attackTimer: 0,
      attackCooldown: 1.5,
      attackApplied: false,
      hitFlashTimer: 0,
      slowTimer: 0,
      elite: true,
      isBoss: true,
      bossNameFa: nameFa,
      telegraphType: 'NONE',
      telegraphTimer: 0,
      scoreValue: cfg.scoreValue,
      deathTimer: cfg.deathDuration,
      strafeSign: 1,
    });
    this.triggerScreenShake(9, 0.35);
    gameAudio.playEventAlert(true);
    this.showBanner(`باس وارد شد: ${nameFa}`, 3.5);
  }

  private updateDynamicEvents(dt: number): void {
    if (this.activeEvent) {
      this.activeEvent.remainingSeconds -= dt;
      if (this.activeEvent.remainingSeconds <= 0) {
        this.activeEvent = null;
      }
    } else {
      this.eventTimer -= dt;
      if (this.eventTimer <= 0) {
        this.eventTimer = 34 + Math.random() * 10;
        const roll = Math.random();
        if (roll < 0.35) {
          this.activeEvent = {
            kind: 'AMBUSH',
            titleFa: 'کمین ناگهانی گله دشمنان!',
            titleEn: 'Sudden Ambush!',
            remainingSeconds: 12,
            totalSeconds: 12,
          };
          for (let i = 0; i < 7; i++) {
            const ang = (Math.PI * 2 * i) / 7;
            this.spawnSingleEnemy(
              EnemyKind.STALKER,
              i === 0,
              this.player.x + Math.cos(ang) * 320,
              this.player.y + Math.sin(ang) * 320
            );
          }
          gameAudio.playEventAlert(true);
        } else if (roll < 0.7) {
          const ang = Math.random() * Math.PI * 2;
          const bx = this.player.x + Math.cos(ang) * 240;
          const by = this.player.y + Math.sin(ang) * 240;
          this.bunkers.push({
            id: this.nextEntityId++,
            x: bx,
            y: by,
            radius: 78,
            progress: 0,
            completed: false,
            life: 24,
          });
          this.activeEvent = {
            kind: 'PROTECTED_ZONE',
            titleFa: 'منطقه پناهگاه دفاعی فعال شد',
            titleEn: 'Defensive Bunker Active',
            remainingSeconds: 24,
            totalSeconds: 24,
            targetX: bx,
            targetY: by,
          };
          gameAudio.playEventAlert(false);
        } else {
          const ang = Math.random() * Math.PI * 2;
          const cx = this.player.x + Math.cos(ang) * 280;
          const cy = this.player.y + Math.sin(ang) * 280;
          this.chests.push({
            id: this.nextEntityId++,
            x: cx,
            y: cy,
            radius: 22,
            opened: false,
            bobPhase: Math.random() * 6,
            life: 32,
          });
          this.activeEvent = {
            kind: 'TREASURE_HUNT',
            titleFa: 'صندوق گنج افسانه‌ای پیدا شد!',
            titleEn: 'Legendary Treasure Spawned!',
            remainingSeconds: 26,
            totalSeconds: 26,
            targetX: cx,
            targetY: cy,
          };
          gameAudio.playTreasureFound();
        }
      }
    }

    // Periodic bonus chest
    this.chestTimer -= dt;
    if (this.chestTimer <= 0) {
      this.chestTimer = 26;
      if (this.chests.filter((c) => !c.opened).length < 2) {
        const ang = Math.random() * Math.PI * 2;
        this.chests.push({
          id: this.nextEntityId++,
          x: this.player.x + Math.cos(ang) * 290,
          y: this.player.y + Math.sin(ang) * 290,
          radius: 22,
          opened: false,
          bobPhase: Math.random() * 6,
          life: 35,
        });
      }
    }
  }

  private updateEnemies(dt: number, obstacles: ObstacleEntity[]): void {
    const p = this.player;
    const surviveList: EnemyEntity[] = [];

    for (const e of this.enemies) {
      e.hitFlashTimer = Math.max(0, e.hitFlashTimer - dt);
      e.slowTimer = Math.max(0, e.slowTimer - dt);
      e.attackCooldown = Math.max(0, e.attackCooldown - dt);

      if (e.state === CharacterState.DEATH) {
        e.deathTimer -= dt;
        if (e.deathTimer > 0) surviveList.push(e);
        continue;
      }

      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1450 && !e.isBoss) continue;

      const angleToPlayer = Math.atan2(dy, dx);
      e.facingAngle = angleToPlayer;
      const cfg = getEnemyConfig(e.kind);
      const speedMult = e.slowTimer > 0 ? 0.52 : 1;

      // Boss & Special Enemy AI
      if (e.isBoss) {
        if ((e.telegraphTimer ?? 0) > 0) {
          e.telegraphTimer = (e.telegraphTimer ?? 0) - dt;
          if ((e.telegraphTimer ?? 0) <= 0) {
            if (e.telegraphType === 'SLAM') {
              this.triggerScreenShake(11, 0.32);
              gameAudio.playExplosion();
              if (dist <= 125) this.damagePlayer(cfg.damage);
              this.spawnParticles(e.x, e.y, '#f43f5e', 18, 220);
            } else if (e.telegraphType === 'RING') {
              this.triggerScreenShake(6, 0.22);
              for (let k = 0; k < 10; k++) {
                const a = (Math.PI * 2 * k) / 10;
                this.enemyProjectiles.push({
                  id: this.nextEntityId++,
                  kind: 'BOSS_ORB',
                  x: e.x,
                  y: e.y,
                  vx: Math.cos(a) * 320,
                  vy: Math.sin(a) * 320,
                  angle: a,
                  radius: 6.5,
                  damage: 18,
                  life: 2.2,
                  maxLife: 2.2,
                });
              }
            }
            e.telegraphType = 'NONE';
            e.attackCooldown = 2.0;
          }
          surviveList.push(e);
          continue;
        }
        if (e.attackCooldown <= 0) {
          e.telegraphType = dist < 130 ? 'SLAM' : 'RING';
          e.telegraphTimer = 0.78;
        }
      }

      // Bomber parabolic bomb throw
      if (e.behavior === 'BOMBER' && dist <= cfg.attackRange && e.attackCooldown <= 0) {
        const flight = Math.max(0.55, Math.min(1.05, dist / (cfg.projectileSpeed ?? 295)));
        this.enemyProjectiles.push({
          id: this.nextEntityId++,
          kind: 'BOMB',
          x: e.x,
          y: e.y,
          vx: (p.x - e.x) / flight,
          vy: (p.y - e.y) / flight,
          angle: angleToPlayer,
          radius: 7,
          damage: cfg.damage,
          life: flight,
          maxLife: flight,
          targetX: p.x,
          targetY: p.y,
          blastRadius: cfg.blastRadius ?? 68,
        });
        e.attackCooldown = cfg.attackCooldown;
        gameAudio.playEnemyShoot();
      } else if (
        (e.behavior === 'SHOOTER' || e.behavior === 'FROST_MAGE' || e.behavior === 'LASER_EYE') &&
        dist <= cfg.attackRange &&
        e.attackCooldown <= 0
      ) {
        const spd = cfg.projectileSpeed ?? 440;
        this.enemyProjectiles.push({
          id: this.nextEntityId++,
          kind: e.behavior === 'FROST_MAGE' ? 'FROST_ORB' : 'BOLT',
          x: e.x,
          y: e.y,
          vx: Math.cos(angleToPlayer) * spd,
          vy: Math.sin(angleToPlayer) * spd,
          angle: angleToPlayer,
          radius: e.behavior === 'FROST_MAGE' ? 6 : 4,
          damage: cfg.damage,
          life: 1.8,
          maxLife: 1.8,
          slowDuration: e.behavior === 'FROST_MAGE' ? 1.8 : 0,
        });
        e.attackCooldown = cfg.attackCooldown;
        gameAudio.playEnemyShoot();
      } else if (e.behavior === 'SUMMONER' && e.attackCooldown <= 0) {
        this.spawnSingleEnemy(EnemyKind.SKELETON, false, e.x + 28, e.y + 18);
        this.spawnSingleEnemy(EnemyKind.GOBLIN, false, e.x - 28, e.y - 18);
        e.attackCooldown = cfg.attackCooldown;
      }

      // Movement toward/around player
      const minR = cfg.preferredMinRange ?? 0;
      let moveAngle = angleToPlayer;
      let moveSpd = e.speed * speedMult;
      if (minR > 0 && dist < minR) {
        moveAngle = angleToPlayer + Math.PI;
      } else if (minR > 0 && dist <= cfg.attackRange * 0.9) {
        moveAngle = angleToPlayer + (Math.PI * 0.5) * e.strafeSign;
        moveSpd *= 0.65;
      }

      if (dist > e.radius + p.radius - 2 || minR > 0) {
        const pos = this.world.resolveCircleObstacles(
          {
            x: e.x + Math.cos(moveAngle) * moveSpd * dt,
            y: e.y + Math.sin(moveAngle) * moveSpd * dt,
          },
          e.radius,
          obstacles
        );
        e.x = pos.x;
        e.y = pos.y;
      }

      // Melee Contact Hit
      if (dist <= e.radius + p.radius + 8 && e.attackCooldown <= 0) {
        if (e.kind === EnemyKind.VOLATILE) {
          this.triggerScreenShake(7, 0.22);
          gameAudio.playExplosion();
          this.spawnParticles(e.x, e.y, '#fb923c', 14, 180);
          this.damagePlayer(cfg.damage);
          e.state = CharacterState.DEATH;
          e.deathTimer = 0.25;
        } else {
          this.damagePlayer(cfg.damage);
          e.attackCooldown = cfg.attackCooldown;
        }
      }

      surviveList.push(e);
    }

    this.enemies = surviveList;
  }

  private damagePlayer(rawAmount: number): void {
    const p = this.player;
    if (p.invulnerableTimer > 0 || this.phase !== GamePhase.PLAYING) return;
    const shieldMitigation = p.bunkerShieldRatio > 0 ? 0.65 : 1;
    const dmg = Math.max(1, Math.round(rawAmount * shieldMitigation));
    p.hp = Math.max(0, p.hp - dmg);
    p.invulnerableTimer = 0.42;
    p.hitFlashTimer = 0.2;
    this.triggerScreenShake(6.5, 0.2);
    this.triggerHaptic(32);
    gameAudio.playHit(true);
    this.addFloatingText(p.x, p.y - 24, `-${dmg}`, '#f87171', 1.08);

    if (p.hp <= 0) {
      this.finishRun(false);
    }
  }

  private damageEnemy(e: EnemyEntity, rawDmg: number, isCrit: boolean): void {
    if (e.state === CharacterState.DEATH) return;
    const dmg = Math.max(1, Math.round(rawDmg));
    e.hp -= dmg;
    e.hitFlashTimer = 0.12;
    if (this.player.lifestealRatio > 0) {
      this.player.hp = Math.min(
        this.player.maxHp,
        this.player.hp + dmg * this.player.lifestealRatio
      );
    }
    this.addFloatingText(
      e.x + (Math.random() - 0.5) * 14,
      e.y - e.radius - 6,
      `${dmg}`,
      isCrit ? '#fde047' : '#f5f5f4',
      isCrit ? 1.15 : 0.95
    );

    if (e.hp <= 0) {
      e.state = CharacterState.DEATH;
      this.kills += 1;
      this.killsByKind[e.kind] = (this.killsByKind[e.kind] ?? 0) + 1;
      if (e.elite || e.isBoss) this.eliteAndBossKills += 1;
      this.score += e.scoreValue;
      this.coinsEarned += e.isBoss ? 80 : e.elite ? 12 : 4;
      this.gemsEarned += e.isBoss ? 8 : 0;

      this.comboCount += 1;
      this.comboDecayTimer = 3.2;
      this.overdriveCharge = Math.min(100, this.overdriveCharge + (e.elite ? 14 : 6));
      if (this.overdriveCharge >= 100 && this.player.overdriveTimer <= 0) {
        this.overdriveCharge = 0;
        this.player.overdriveTimer = COMBAT_CONFIG.OVERDRIVE_DURATION;
        this.triggerScreenShake(5, 0.2);
        this.showBanner('حالت اُوِردرایو فعال شد!', 2.4);
      }

      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        try {
          localStorage.setItem('boundless_swordsman_best_score', String(this.bestScore));
        } catch {
          // ignore
        }
      }

      gameAudio.playEnemyDeath();
      this.spawnParticles(e.x, e.y, e.isBoss ? '#fb7185' : '#a3e635', e.isBoss ? 22 : 8);

      // Drops
      if (Math.random() < (e.elite ? 0.85 : 0.24)) {
        this.pouches.push({
          id: this.nextEntityId++,
          kind: Math.random() < 0.45 ? PouchKind.HEAL : PouchKind.SCORE,
          x: e.x,
          y: e.y,
          radius: 14,
          value: Math.random() < 0.45 ? COMBAT_CONFIG.POUCH_HEAL_AMOUNT : 25,
          bobPhase: Math.random() * 6,
          life: 18,
        });
      }

      if (e.isBoss) {
        this.triggerScreenShake(12, 0.42);
        const stage = getStageById(this.stageId);
        if (!stage.isInfiniteMode) {
          this.finishRun(true);
        }
      }
    }
  }

  private updateBullets(dt: number, obstacles: ObstacleEntity[]): void {
    const alive: BulletEntity[] = [];
    for (const b of this.bullets) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0) continue;

      if (this.world.pointHitsSolidObstacle(b.x, b.y, b.radius, obstacles)) {
        this.spawnParticles(b.x, b.y, b.color, 3, 70);
        continue;
      }

      let consumed = false;
      for (const e of this.enemies) {
        if (e.state === CharacterState.DEATH || b.hitEnemyIds.includes(e.id)) continue;
        if (Math.hypot(e.x - b.x, e.y - b.y) <= e.radius + b.radius + 3) {
          b.hitEnemyIds.push(e.id);
          this.damageEnemy(e, b.damage, Boolean(b.isCrit));
          this.spawnParticles(b.x, b.y, b.color, 4, 90);
          b.pierceLeft -= 1;
          if (b.pierceLeft <= 0) {
            consumed = true;
            break;
          }
        }
      }
      if (!consumed) alive.push(b);
    }
    this.bullets = alive;
  }

  private updateEnemyProjectiles(dt: number): void {
    const alive: EnemyProjectileEntity[] = [];
    for (const pr of this.enemyProjectiles) {
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;

      if (pr.kind === 'BOMB') {
        if (pr.life <= 0) {
          const tx = pr.targetX ?? pr.x;
          const ty = pr.targetY ?? pr.y;
          const br = pr.blastRadius ?? 68;
          this.triggerScreenShake(7, 0.22);
          gameAudio.playExplosion();
          this.spawnParticles(tx, ty, '#fb923c', 14, 190);
          if (Math.hypot(this.player.x - tx, this.player.y - ty) <= br) {
            this.damagePlayer(pr.damage);
          }
          continue;
        }
        alive.push(pr);
        continue;
      }

      if (pr.life <= 0) continue;
      if (
        Math.hypot(this.player.x - pr.x, this.player.y - pr.y) <=
        this.player.radius + pr.radius
      ) {
        if (pr.slowDuration && pr.slowDuration > 0) {
          this.player.slowTimer = Math.max(this.player.slowTimer, pr.slowDuration);
        }
        this.damagePlayer(pr.damage);
        continue;
      }
      alive.push(pr);
    }
    this.enemyProjectiles = alive;
  }

  private updatePickupsAndChests(dt: number): void {
    const magnet = 62 + this.player.pickupRadiusBonus;
    const keptPouches: PouchEntity[] = [];

    for (const p of this.pouches) {
      p.bobPhase += dt * 3.5;
      p.life -= dt;
      if (p.life <= 0) continue;

      const dx = this.player.x - p.x;
      const dy = this.player.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d < magnet && d > 1) {
        p.x += (dx / d) * 290 * dt;
        p.y += (dy / d) * 290 * dt;
      }
      if (d <= this.player.radius + p.radius + 6) {
        this.pouchesCollected += 1;
        if (p.kind === PouchKind.HEAL) {
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + p.value);
          this.addFloatingText(this.player.x, this.player.y - 20, `+${p.value} HP`, '#34d399');
          gameAudio.playPouchPickup(false);
        } else {
          this.score += p.value;
          this.coinsEarned += 8;
          this.addFloatingText(this.player.x, this.player.y - 20, `+${p.value}`, '#fbbf24');
          gameAudio.playPouchPickup(true);
        }
        continue;
      }
      keptPouches.push(p);
    }
    this.pouches = keptPouches;

    // Bunkers
    let insideBunker = false;
    const keptBunkers: BunkerZoneEntity[] = [];
    for (const b of this.bunkers) {
      b.life -= dt;
      if (b.life <= 0 || b.completed) continue;
      if (Math.hypot(this.player.x - b.x, this.player.y - b.y) <= b.radius) {
        insideBunker = true;
        b.progress = Math.min(1, b.progress + dt * 0.22);
        if (b.progress >= 1) {
          b.completed = true;
          this.coinsEarned += 35;
          this.gemsEarned += 2;
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
          gameAudio.playZoneCapture();
          this.showBanner('پناهگاه با موفقیت ایمن‌سازی شد! +۲ الماس', 2.6);
          continue;
        }
      }
      keptBunkers.push(b);
    }
    this.bunkers = keptBunkers;
    this.player.bunkerShieldRatio = insideBunker ? 1 : 0;

    // Treasure Chests -> Trigger 3-card Draft Choice Modal
    for (const c of this.chests) {
      if (c.opened) continue;
      c.life -= dt;
      if (Math.hypot(this.player.x - c.x, this.player.y - c.y) <= this.player.radius + c.radius + 8) {
        c.opened = true;
        this.treasuresFound += 1;
        this.coinsEarned += 25;
        gameAudio.playTreasureFound();
        const shuffled = [...DRAFT_POOL].sort(() => Math.random() - 0.5);
        this.draftOffers = shuffled.slice(0, 3);
        this.phase = GamePhase.DRAFT_CHOICE;
        this.joystickOrigin = null;
        this.joystickCurrent = null;
        this.emitHud();
        break;
      }
    }
    this.chests = this.chests.filter((c) => !c.opened && c.life > 0);
  }

  private updateEffects(dt: number): void {
    this.slashArcs = this.slashArcs.filter((a) => {
      a.life -= dt;
      return a.life > 0;
    });
    this.particles = this.particles.filter((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      return pt.life > 0;
    });
    this.floatingTexts = this.floatingTexts.filter((ft) => {
      ft.y += ft.vy * dt;
      ft.life -= dt;
      return ft.life > 0;
    });
  }

  private checkMilestones(): void {
    while (
      this.milestoneIndex < GUN_UPGRADE_MILESTONES.length &&
      this.score >= GUN_UPGRADE_MILESTONES[this.milestoneIndex]
    ) {
      this.milestoneIndex += 1;
      const upgradeRate =
        this.preferredUpgrade === 'FIRE_RATE' ||
        (this.preferredUpgrade === 'AUTO' && this.fireRateLevel <= this.penetrationLevel);
      if (upgradeRate && this.fireRateLevel < COMBAT_CONFIG.GUN_MAX_FIRE_RATE_LEVEL) {
        this.fireRateLevel += 1;
        gameAudio.playGunUpgrade('FIRE_RATE');
        this.showBanner(`ارتقای سلاح: سرعت شلیک سطح ${this.fireRateLevel}`, 2.2);
      } else if (this.penetrationLevel < COMBAT_CONFIG.GUN_MAX_PENETRATION_LEVEL) {
        this.penetrationLevel += 1;
        gameAudio.playGunUpgrade('PENETRATION');
        this.showBanner(`ارتقای سلاح: نفوذ گلوله سطح ${this.penetrationLevel}`, 2.2);
      }
    }
  }

  private checkAchievements(): void {
    const snap = this.buildHudSnapshot();
    let changed = false;
    for (const ach of ACHIEVEMENTS) {
      if (!this.unlockedAchievementIds.includes(ach.id) && ach.check(snap)) {
        this.unlockedAchievementIds.push(ach.id);
        this.sessionUnlockedAchievementIds.push(ach.id);
        changed = true;
        gameAudio.playAchievementUnlock();
        this.showBanner(`مدال جدید: ${ach.titleFa}`, 2.8);
      }
    }
    if (changed) {
      saveUnlockedAchievements(this.unlockedAchievementIds);
    }
  }

  private finishRun(victory: boolean): void {
    if (this.runReported) return;
    this.runReported = true;
    const stage = getStageById(this.stageId);
    if (victory) {
      this.coinsEarned += stage.rewardCoins;
      this.gemsEarned += stage.rewardGems;
      gameAudio.playTreasureFound();
    } else {
      gameAudio.playPlayerDeath();
    }

    this.phase = victory ? GamePhase.VICTORY : GamePhase.GAME_OVER;
    this.joystickOrigin = null;
    this.joystickCurrent = null;
    this.emitHud();

    if (this.onRunComplete) {
      this.onRunComplete({
        stageId: this.stageId,
        victory,
        isInfiniteMode: stage.isInfiniteMode,
        infiniteLoop: this.infiniteLoop,
        score: this.score,
        kills: this.kills,
        killsByKind: { ...this.killsByKind },
        eliteAndBossKills: this.eliteAndBossKills,
        wave: this.wave,
        elapsedSeconds: this.elapsedSeconds,
        coinsEarned: this.coinsEarned,
        gemsEarned: this.gemsEarned,
        pouchesCollected: this.pouchesCollected,
        treasuresFound: this.treasuresFound,
        unlockedAchievementIds: [...this.unlockedAchievementIds],
      });
    }
  }

  private render(): void {
    const canvas = this.canvas;
    const ctx = this.ctx;
    const cssW = canvas.clientWidth || window.innerWidth;
    const cssH = canvas.clientHeight || window.innerHeight;
    if (cssW <= 0 || cssH <= 0) return;

    const now = performance.now() / 1000;
    const stage = getStageById(this.stageId);
    const biome = stage.isInfiniteMode
      ? getBiomeForWave(this.wave)
      : getBiomeById(stage.biomeId);

    const isMobile = Math.min(cssW, cssH) < 640;
    const zoom = isMobile ? 0.86 : 1;

    ctx.save();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Camera Shake offset
    const sx =
      this.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * this.shakeIntensity : 0;
    const sy =
      this.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * this.shakeIntensity : 0;

    ctx.translate(cssW * 0.5 + sx, cssH * 0.5 + sy);
    ctx.scale(zoom, zoom);
    ctx.translate(-this.player.x, -this.player.y);

    const viewW = cssW / zoom;
    const viewH = cssH / zoom;
    renderBiomeGround(ctx, this.player.x, this.player.y, viewW, viewH, biome);
    renderBunkerZones(ctx, this.bunkers, now);
    renderTreasureChests(ctx, this.chests, now);

    const obstacles = this.world.getObstaclesInView(
      this.player.x,
      this.player.y,
      viewW * 0.6,
      viewH * 0.6
    );
    for (const obs of obstacles) {
      if (obs.kind !== ObstacleKind.TREE) renderObstacle(ctx, obs, now, biome);
    }

    renderPouches(ctx, this.pouches);

    const primaryWeapon = this.getPrimaryWeapon();
    const orbitBlades = this.equippedWeapons.find(
      (w) => w.weaponId === WeaponId.ORBIT_BLADES
    );
    const orbitCount = orbitBlades
      ? computeWeaponStats(orbitBlades.weaponId, orbitBlades.rarity, orbitBlades.level).count
      : 0;

    renderPlayer(ctx, this.player, primaryWeapon.weaponId, orbitCount, this.orbitTime, now);

    for (const e of this.enemies) {
      renderEnemy(ctx, e, now);
    }

    renderBullets(ctx, this.bullets);
    renderEnemyProjectiles(ctx, this.enemyProjectiles, now);

    for (const obs of obstacles) {
      if (obs.kind === ObstacleKind.TREE) renderObstacle(ctx, obs, now, biome);
    }

    renderEffectsAndText(ctx, this.slashArcs, this.particles, this.floatingTexts);
    ctx.restore();

    // Screen-space weather, minimap, and joystick
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.weather.render(ctx, cssW, cssH, biome);

    if (this.phase === GamePhase.PLAYING || this.phase === GamePhase.PAUSED) {
      renderRadarMinimap(
        ctx,
        cssW,
        cssH,
        this.player.x,
        this.player.y,
        this.enemies,
        this.pouches,
        this.chests,
        this.bunkers,
        biome
      );
    }

    if (this.phase === GamePhase.PLAYING) {
      renderVirtualJoystick(ctx, this.joystickOrigin, this.joystickCurrent);
    }
    ctx.restore();
  }

  private buildHudSnapshot(): HudSnapshot {
    const stage = getStageById(this.stageId);
    const biome = stage.isInfiniteMode
      ? getBiomeForWave(this.wave)
      : getBiomeById(stage.biomeId);
    const primary = this.getPrimaryWeapon();
    const pStats = computeWeaponStats(primary.weaponId, primary.rarity, primary.level);
    const rateScale =
      (1 + (this.fireRateLevel - 1) * 0.16) *
      this.player.fireRateMult *
      (this.player.overdriveTimer > 0 ? 1.45 : 1);
    const shotsPerSec = Number((rateScale / Math.max(0.06, pStats.cooldown)).toFixed(1));
    const activeBoss = this.enemies.find(
      (e) => e.isBoss && e.state !== CharacterState.DEATH
    );

    const weaponSlots: WeaponHudSlot[] = this.equippedWeapons.map((w, idx) => {
      const def = WEAPON_DEFS[w.weaponId];
      return {
        uid: w.uid,
        weaponId: w.weaponId,
        rarity: w.rarity,
        level: w.level,
        nameFa: def.nameFa,
        nameEn: def.nameEn,
        color: def.color,
        isPrimary: idx === this.activePrimaryWeaponIndex,
        cooldownRatio: 0,
      };
    });

    const dashMax = COMBAT_CONFIG.DASH_COOLDOWN / this.player.speedMult;
    return {
      phase: this.phase,
      stageId: stage.id,
      stageNameFa: stage.nameFa,
      stageNameEn: stage.nameEn,
      isInfiniteMode: stage.isInfiniteMode,
      infiniteLoop: this.infiniteLoop,
      hp: Math.ceil(this.player.hp),
      maxHp: this.player.maxHp,
      score: this.score,
      bestScore: this.bestScore,
      kills: this.kills,
      killsByKind: { ...this.killsByKind },
      eliteAndBossKills: this.eliteAndBossKills,
      wave: this.wave,
      elapsedSeconds: this.elapsedSeconds,
      stageDurationSeconds: stage.durationSeconds,
      ammoInMag: this.player.ammoInMag,
      magazineSize: this.player.magazineSize,
      reloading: this.player.reloading,
      reloadProgress: this.player.reloading
        ? 1 - Math.max(0, this.player.reloadTimer / this.player.reloadDuration)
        : 1,
      fireRateLevel: this.fireRateLevel,
      penetrationLevel: this.penetrationLevel,
      bulletPierceCount: pStats.pierce + (this.penetrationLevel - 1),
      shotsPerSecond: shotsPerSec,
      nextUpgradeScore: GUN_UPGRADE_MILESTONES[this.milestoneIndex] ?? null,
      preferredUpgrade: this.preferredUpgrade,
      dashCooldownRatio: Math.max(0, 1 - this.player.dashCooldown / Math.max(0.1, dashMax)),
      dashReady: this.player.dashCooldown <= 0,
      comboCount: this.comboCount,
      overdriveRatio: this.overdriveCharge / 100,
      overdriveActive: this.player.overdriveTimer > 0,
      biomeId: biome.id,
      biomeNameFa: biome.nameFa,
      weather: this.weather.getKind(),
      activeEvent: this.activeEvent ? { ...this.activeEvent } : null,
      inBunker: this.player.bunkerShieldRatio > 0,
      bossActive: Boolean(activeBoss),
      bossNameFa: activeBoss?.bossNameFa ?? stage.bossNameFa,
      bossHp: activeBoss ? Math.max(0, Math.ceil(activeBoss.hp)) : 0,
      bossMaxHp: activeBoss ? activeBoss.maxHp : stage.bossHp,
      draftOffers: [...this.draftOffers],
      weaponSlots,
      activePrimaryWeaponIndex: this.activePrimaryWeaponIndex,
      coinsEarned: this.coinsEarned,
      gemsEarned: this.gemsEarned,
      treasuresFound: this.treasuresFound,
      pouchesCollected: this.pouchesCollected,
      unlockedAchievementIds: [...this.unlockedAchievementIds],
      sessionUnlockedAchievementIds: [...this.sessionUnlockedAchievementIds],
      bannerTextFa: this.bannerTextFa,
      joystickOrigin: this.joystickOrigin,
      joystickCurrent: this.joystickCurrent,
    };
  }

  private emitHud(): void {
    this.onHudUpdate(this.buildHudSnapshot());
  }

  private resizeCanvas = (): void => {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.max(1, Math.floor(w * dpr));
    this.canvas.height = Math.max(1, Math.floor(h * dpr));
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.keysPressed.add(e.code);
    if (e.code === 'Space') this.triggerDash();
    if (e.code === 'KeyR') this.triggerReload();
    if (e.code === 'KeyQ') this.cyclePrimaryWeapon();
    if (e.code === 'Escape' || e.code === 'KeyP') this.togglePause();
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keysPressed.delete(e.code);
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.phase !== GamePhase.PLAYING) return;
    if (this.activePointerId !== null) return;
    gameAudio.unlock();
    this.activePointerId = e.pointerId;
    const rect = this.canvas.getBoundingClientRect();
    const pt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (this.joystickMode === 'FIXED') {
      this.joystickOrigin = { x: rect.width * 0.18, y: rect.height * 0.72 };
      this.joystickCurrent = pt;
    } else {
      this.joystickOrigin = pt;
      this.joystickCurrent = pt;
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (e.pointerId !== this.activePointerId || this.phase !== GamePhase.PLAYING) return;
    const rect = this.canvas.getBoundingClientRect();
    this.joystickCurrent = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (e.pointerId === this.activePointerId) {
      this.activePointerId = null;
      this.joystickOrigin = null;
      this.joystickCurrent = null;
    }
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.resizeCanvas);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
  }

  private unbindEvents(): void {
    window.removeEventListener('resize', this.resizeCanvas);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
  }
}
