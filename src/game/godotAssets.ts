import { BIOMES } from './biomes';
import {
  renderBiomeGround,
  renderEnemy,
  renderObstacle,
  renderPlayer,
  renderPouches,
  renderTreasureChests,
} from './renderer';
import {
  CharacterState,
  EnemyKind,
  ObstacleKind,
  PouchKind,
} from './types';
import { WeaponId } from './weapons';

function canvasToPngUint8(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, half: number) => void
): Uint8Array {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  draw(ctx, size * 0.5);
  const url = c.toDataURL('image/png');
  const b64 = url.split(',')[1] || '';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function buildGodotSpriteAssets(): Record<string, Uint8Array> {
  const out: Record<string, Uint8Array> = {};
  const biome = BIOMES[0];

  // Player sprite sheet variants per primary gun
  const gunWeapons: WeaponId[] = [
    WeaponId.RIFLE,
    WeaponId.SHOTGUN,
    WeaponId.SMG,
    WeaponId.RAILGUN,
    WeaponId.PLASMA_ORB,
  ];
  for (const wId of gunWeapons) {
    out[`assets/sprites/player_${wId.toLowerCase()}.png`] = canvasToPngUint8(
      128,
      (ctx, h) => {
        ctx.translate(h, h);
        ctx.scale(1.35, 1.35);
        renderPlayer(
          ctx,
          {
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            radius: 18,
            facingAngle: 0,
            hp: 110,
            maxHp: 110,
            state: CharacterState.IDLE,
            stateTime: 0,
            walkCycle: 0,
            fireCooldown: 0,
            shotAnimTimer: 0,
            ammoInMag: 22,
            magazineSize: 22,
            reloading: false,
            reloadTimer: 0,
            reloadDuration: 0.68,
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
          },
          wId,
          0,
          0,
          0
        );
      }
    );
  }

  // All 13 Enemy Classes rendered directly from renderer.ts
  for (const kind of Object.values(EnemyKind)) {
    const isBoss = kind === EnemyKind.STAGE_BOSS;
    out[`assets/sprites/enemy_${kind.toLowerCase()}.png`] = canvasToPngUint8(
      isBoss ? 160 : 112,
      (ctx, h) => {
        ctx.translate(h, h);
        ctx.scale(isBoss ? 1.4 : 1.3, isBoss ? 1.4 : 1.3);
        renderEnemy(
          ctx,
          {
            id: 1,
            kind,
            behavior: isBoss ? 'BOSS' : 'MELEE',
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            radius: isBoss ? 36 : kind === EnemyKind.BRUTE ? 24 : 17,
            facingAngle: 0,
            hp: 100,
            maxHp: 100,
            speed: 100,
            state: CharacterState.WALK,
            stateTime: 0,
            walkCycle: 0,
            attackTimer: 0,
            attackCooldown: 0,
            attackApplied: false,
            hitFlashTimer: 0,
            slowTimer: 0,
            elite: isBoss,
            isBoss,
            scoreValue: 50,
            deathTimer: 1,
            strafeSign: 1,
          },
          0
        );
      }
    );
  }

  // Obstacles
  const obsKinds = [
    ObstacleKind.ROCK,
    ObstacleKind.BUSH,
    ObstacleKind.TREE,
    ObstacleKind.PILLAR,
    ObstacleKind.RUIN_WALL,
  ];
  for (const k of obsKinds) {
    out[`assets/sprites/obs_${k.toLowerCase()}.png`] = canvasToPngUint8(
      140,
      (ctx, h) => {
        renderObstacle(
          ctx,
          {
            id: 1,
            kind: k,
            x: h,
            y: h,
            radius: k === ObstacleKind.TREE ? 26 : 24,
            solid: k !== ObstacleKind.BUSH,
            rotation: 0.25,
            variant: 0,
            swayPhase: 0,
            rustle: 0,
            length: 96,
            thickness: 24,
          },
          0,
          biome
        );
      }
    );
  }

  // Pickups & Chest
  out['assets/sprites/pouch_heal.png'] = canvasToPngUint8(64, (ctx, h) => {
    renderPouches(ctx, [
      { id: 1, kind: PouchKind.HEAL, x: h, y: h, radius: 14, value: 14, bobPhase: 0, life: 10 },
    ]);
  });
  out['assets/sprites/pouch_score.png'] = canvasToPngUint8(64, (ctx, h) => {
    renderPouches(ctx, [
      { id: 2, kind: PouchKind.SCORE, x: h, y: h, radius: 14, value: 25, bobPhase: 0, life: 10 },
    ]);
  });
  out['assets/sprites/treasure_chest.png'] = canvasToPngUint8(96, (ctx, h) => {
    renderTreasureChests(
      ctx,
      [{ id: 3, x: h, y: h, radius: 22, opened: false, bobPhase: 0, life: 10 }],
      0
    );
  });

  // 5 Biome seamless floor tiles
  for (const b of BIOMES) {
    out[`assets/backgrounds/biome_${b.id.toLowerCase()}.png`] = canvasToPngUint8(
      280,
      (ctx, h) => {
        renderBiomeGround(ctx, h, h, 280, 280, b);
      }
    );
  }

  // Orbit Blade & Bullet & Enemy Orb
  out['assets/sprites/bullet_player.png'] = canvasToPngUint8(48, (ctx, h) => {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.roundRect(6, h - 4, 34, 8, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(38, h, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
  out['assets/sprites/bullet_enemy.png'] = canvasToPngUint8(48, (ctx, h) => {
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(h, h, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe4e6';
    ctx.beginPath();
    ctx.arc(h, h, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
  out['assets/sprites/orbit_blade.png'] = canvasToPngUint8(64, (ctx, h) => {
    ctx.translate(h, h);
    ctx.fillStyle = '#c4b5fd';
    ctx.strokeStyle = '#4c1d95';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-12, -9);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-12, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  return out;
}
