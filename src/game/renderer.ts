import type { BiomePalette } from './biomes';
import {
  CharacterState,
  EnemyKind,
  ObstacleKind,
  PouchKind,
  type BulletEntity,
  type BunkerZoneEntity,
  type EnemyEntity,
  type EnemyProjectileEntity,
  type FloatingText,
  type ObstacleEntity,
  type ParticleEffect,
  type PlayerEntity,
  type PouchEntity,
  type SlashArcEffect,
  type TreasureChestEntity,
  type Vector2,
} from './types';
import { WeaponId } from './weapons';
import { hash2D } from './world';

function drawEllipseShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  alpha = 0.35
): void {
  ctx.fillStyle = `rgba(5, 8, 6, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function renderBiomeGround(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  biome: BiomePalette
): void {
  ctx.fillStyle = biome.groundBg;
  ctx.fillRect(camX - viewW * 0.6, camY - viewH * 0.6, viewW * 1.2, viewH * 1.2);

  const tile = 140;
  const startX = Math.floor((camX - viewW * 0.55) / tile) * tile;
  const endX = camX + viewW * 0.55 + tile;
  const startY = Math.floor((camY - viewH * 0.55) / tile) * tile;
  const endY = camY + viewH * 0.55 + tile;

  for (let y = startY; y < endY; y += tile) {
    for (let x = startX; x < endX; x += tile) {
      const gx = Math.round(x / tile);
      const gy = Math.round(y / tile);
      const h = hash2D(gx, gy, 77);

      ctx.fillStyle = h > 0.5 ? biome.turfPatchA : biome.turfPatchB;
      ctx.beginPath();
      ctx.ellipse(
        x + tile * 0.5,
        y + tile * 0.5,
        tile * (0.28 + h * 0.14),
        tile * (0.22 + (1 - h) * 0.12),
        h * Math.PI,
        0,
        Math.PI * 2
      );
      ctx.fill();

      if (h > 0.72) {
        ctx.fillStyle = biome.flagstoneFill;
        ctx.strokeStyle = biome.flagstoneStroke;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(x + 28, y + 34, 42, 30, 5);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = biome.flagstoneCrack;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 36, y + 40);
        ctx.lineTo(x + 54, y + 52);
        ctx.stroke();
      } else if (h < 0.32) {
        // Grass blades / biome pebbles
        ctx.strokeStyle = h < 0.16 ? biome.grassBladeA : biome.grassBladeB;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x + 62, y + 84);
        ctx.lineTo(x + 57, y + 73);
        ctx.moveTo(x + 65, y + 84);
        ctx.lineTo(x + 71, y + 72);
        ctx.stroke();
      }

      if (h > 0.89) {
        ctx.fillStyle = biome.accentSpotColor;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(x + 98, y + 44, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  }
}

export function renderBunkerZones(
  ctx: CanvasRenderingContext2D,
  bunkers: BunkerZoneEntity[],
  now: number
): void {
  for (const b of bunkers) {
    if (b.completed) continue;
    const pulse = 0.7 + Math.sin(now * 4.5) * 0.3;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.fillStyle = 'rgba(14, 165, 233, 0.11)';
    ctx.beginPath();
    ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(56, 189, 248, ${0.5 + pulse * 0.35})`;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Capture progress ring
    if (b.progress > 0) {
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * b.progress);
      ctx.stroke();
    }

    ctx.restore();
  }
}

export function renderTreasureChests(
  ctx: CanvasRenderingContext2D,
  chests: TreasureChestEntity[],
  now: number
): void {
  for (const c of chests) {
    if (c.opened) continue;
    const bob = Math.sin(now * 3.5 + c.bobPhase) * 3;
    ctx.save();
    ctx.translate(c.x, c.y);

    // Aura
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, c.radius + 7 + Math.sin(now * 4) * 3, 0, Math.PI * 2);
    ctx.stroke();

    drawEllipseShadow(ctx, 0, 8, 18, 9, 0.42);
    ctx.translate(0, bob);

    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-15, -12, 30, 22, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-15, -3, 30, 4);
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export function renderObstacle(
  ctx: CanvasRenderingContext2D,
  obs: ObstacleEntity,
  now: number,
  biome: BiomePalette
): void {
  const r = obs.radius;
  if (obs.kind === ObstacleKind.ROCK) {
    drawEllipseShadow(ctx, obs.x + 2, obs.y + 4, r * 1.08, r * 0.84, 0.38);
    ctx.save();
    ctx.translate(obs.x, obs.y);
    ctx.rotate(obs.rotation);
    ctx.fillStyle = biome.rockBase;
    ctx.beginPath();
    ctx.moveTo(-r * 0.95, -r * 0.2);
    ctx.lineTo(-r * 0.5, -r * 0.88);
    ctx.lineTo(r * 0.48, -r * 0.82);
    ctx.lineTo(r * 0.96, -r * 0.14);
    ctx.lineTo(r * 0.7, r * 0.78);
    ctx.lineTo(-r * 0.32, r * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#141916';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = biome.rockHighlight;
    ctx.beginPath();
    ctx.ellipse(-r * 0.2, -r * 0.35, r * 0.42, r * 0.25, 0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = biome.mossColor;
    ctx.beginPath();
    ctx.ellipse(r * 0.28, r * 0.38, r * 0.26, r * 0.16, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (obs.kind === ObstacleKind.BUSH) {
    const sway = Math.sin(now * 2.1 + obs.swayPhase) * 2.5;
    drawEllipseShadow(ctx, obs.x + 1, obs.y + 4, r * 1.05, r * 0.78, 0.28);
    ctx.save();
    ctx.translate(obs.x, obs.y);
    ctx.fillStyle = biome.bushDark;
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5 + obs.rotation;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.4 + sway * 0.4, Math.sin(a) * r * 0.35, r * 0.54, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = biome.bushMid;
    ctx.beginPath();
    ctx.arc(sway * 0.7, -1, r * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = biome.bushLight;
    ctx.beginPath();
    ctx.arc(sway - r * 0.16, -r * 0.18, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (obs.kind === ObstacleKind.TREE) {
    const canopyR = r * 1.48;
    const swayX = Math.sin(now * 1.6 + obs.swayPhase) * 2.4;
    const swayY = Math.cos(now * 1.25 + obs.swayPhase) * 1.2;
    drawEllipseShadow(ctx, obs.x + 5, obs.y + 8, canopyR * 1.05, canopyR * 0.82, 0.44);
    ctx.save();
    ctx.translate(obs.x, obs.y);
    ctx.fillStyle = biome.treeTrunk;
    ctx.beginPath();
    ctx.arc(0, 2, r * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#140e09';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = biome.treeCanopyDark;
    ctx.beginPath();
    ctx.arc(swayX * 0.45, -5 + swayY * 0.45, canopyR * 0.88, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,14,12,0.65)';
    ctx.stroke();

    ctx.fillStyle = biome.treeCanopyMid;
    ctx.beginPath();
    ctx.arc(swayX * 0.72, -7 + swayY * 0.72, canopyR * 0.72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = biome.treeCanopyLight;
    ctx.beginPath();
    ctx.arc(swayX - canopyR * 0.2, -11 + swayY, canopyR * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (obs.kind === ObstacleKind.PILLAR) {
    drawEllipseShadow(ctx, obs.x + 4, obs.y + 6, r * 1.15, r * 0.9, 0.42);
    ctx.save();
    ctx.translate(obs.x, obs.y);
    ctx.rotate(obs.rotation);
    ctx.fillStyle = biome.ruinBase;
    ctx.beginPath();
    ctx.roundRect(-r * 0.96, -r * 0.96, r * 1.92, r * 1.92, 4);
    ctx.fill();
    ctx.strokeStyle = '#141916';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = biome.ruinCap;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.76, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = biome.ruinJoint;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    if (biome.ruinGlowColor) {
      ctx.strokeStyle = biome.ruinGlowColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.48, 0.4, Math.PI * 1.4);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // RUIN_WALL
  const len = obs.length ?? 104;
  const thick = obs.thickness ?? 24;
  ctx.save();
  ctx.translate(obs.x, obs.y);
  ctx.rotate(obs.rotation);
  ctx.fillStyle = 'rgba(6, 10, 8, 0.40)';
  ctx.beginPath();
  ctx.roundRect(-len * 0.5 + 3, -thick * 0.5 + 6, len + 2, thick + 2, 5);
  ctx.fill();

  ctx.fillStyle = biome.ruinBase;
  ctx.beginPath();
  ctx.roundRect(-len * 0.5, -thick * 0.5, len, thick, 4);
  ctx.fill();
  ctx.strokeStyle = '#141916';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = biome.ruinCap;
  ctx.beginPath();
  ctx.roundRect(-len * 0.5 + 4, -thick * 0.5 + 3, len - 8, thick - 8, 3);
  ctx.fill();
  ctx.restore();
}

export function renderPouches(
  ctx: CanvasRenderingContext2D,
  pouches: PouchEntity[]
): void {
  for (const p of pouches) {
    const bob = Math.sin(p.bobPhase) * 2.5;
    const isHeal = p.kind === PouchKind.HEAL;
    const aura = isHeal ? 'rgba(16, 185, 129, 0.38)' : 'rgba(251, 191, 36, 0.35)';
    const body = isHeal ? '#065f46' : '#b45309';
    const tie = isHeal ? '#34d399' : '#fbbf24';
    const icon = isHeal ? '#d1fae5' : '#fef3c7';

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 4, 0, Math.PI * 2);
    ctx.strokeStyle = aura;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    drawEllipseShadow(ctx, 0, 2, 11, 7, 0.32);
    ctx.translate(0, bob);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, 1, 10, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.strokeStyle = tie;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -7);
    ctx.lineTo(4, -7);
    ctx.stroke();

    ctx.strokeStyle = icon;
    ctx.fillStyle = icon;
    ctx.lineWidth = 1.7;
    if (isHeal) {
      ctx.beginPath();
      ctx.moveTo(-3.5, 1);
      ctx.lineTo(3.5, 1);
      ctx.moveTo(0, -2.5);
      ctx.lineTo(0, 4.5);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 1, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function renderPlayer(
  ctx: CanvasRenderingContext2D,
  player: PlayerEntity,
  primaryWeaponId: WeaponId,
  orbitBladesCount: number,
  orbitTime: number,
  now: number
): void {
  ctx.save();
  ctx.translate(player.x, player.y);

  // Overdrive Golden Ring
  if (player.overdriveTimer > 0) {
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.45 + Math.sin(now * 16) * 0.3})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, player.radius + 14, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Bunker Shield Ring
  if (player.bunkerShieldRatio > 0) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, player.radius + 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Orbiting Blades
  if (orbitBladesCount > 0) {
    const orbitR = 78;
    for (let i = 0; i < orbitBladesCount; i++) {
      const a = orbitTime * 4.2 + (Math.PI * 2 * i) / orbitBladesCount;
      const bx = Math.cos(a) * orbitR;
      const by = Math.sin(a) * orbitR;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(a + Math.PI * 0.5);
      ctx.fillStyle = '#c4b5fd';
      ctx.strokeStyle = '#4c1d95';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-6, -4.5);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-6, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Dash Ghost Ring
  if (player.dashTimer > 0) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.beginPath();
    ctx.arc(-player.dashDirX * 16, -player.dashDirY * 16, player.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  drawEllipseShadow(ctx, 0, 5, player.radius * 1.05, player.radius * 0.72, 0.45);

  const bob = player.state === CharacterState.WALK ? Math.sin(player.walkCycle * 10) * 1.8 : 0;
  ctx.rotate(player.facingAngle);

  // Armor Shoulders & Torso
  ctx.fillStyle = player.hitFlashTimer > 0 ? '#fecaca' : '#1e293b';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-13, -15 + bob * 0.3, 24, 30, 8);
  ctx.fill();
  ctx.stroke();

  // Tactical Chest & Shoulder Pads
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.roundRect(-10, -14, 10, 7, 3);
  ctx.roundRect(-10, 7, 10, 7, 3);
  ctx.fill();

  // Weapon Barrel Silhouette
  const recoil = player.shotAnimTimer > 0 ? -4 : 0;
  ctx.save();
  ctx.translate(recoil, 4);
  if (primaryWeaponId === WeaponId.SHOTGUN) {
    ctx.fillStyle = '#475569';
    ctx.fillRect(4, -3.5, 22, 7);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(10, -2, 8, 4);
  } else if (primaryWeaponId === WeaponId.RAILGUN) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(4, -3.5, 27, 7);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(8, -1.3, 22, 2.6);
  } else if (primaryWeaponId === WeaponId.SMG) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(5, -2.5, 19, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(10, -1, 8, 2);
  } else {
    ctx.fillStyle = '#334155';
    ctx.fillRect(4, -2.8, 24, 5.6);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(12, -1, 12, 2);
  }
  ctx.restore();

  // Muzzle Flash
  if (player.shotAnimTimer > 0.05) {
    ctx.fillStyle = 'rgba(254, 240, 138, 0.92)';
    ctx.beginPath();
    ctx.moveTo(28, 4);
    ctx.lineTo(39, -2);
    ctx.lineTo(35, 4);
    ctx.lineTo(39, 10);
    ctx.closePath();
    ctx.fill();
  }

  // Helmet & Visor
  ctx.fillStyle = player.hitFlashTimer > 0 ? '#ffffff' : '#334155';
  ctx.strokeStyle = '#090d0a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing Visor Slit
  ctx.fillStyle = player.overdriveTimer > 0 ? '#fde047' : '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(4, -6, 6, 12, 3);
  ctx.fill();

  ctx.restore();

  // Reloading Arc Under Player
  if (player.reloading) {
    const pct = 1 - Math.max(0, player.reloadTimer / player.reloadDuration);
    ctx.save();
    ctx.translate(player.x, player.y + player.radius + 11);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(-18, -3, 36, 5);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-18, -3, 36 * pct, 5);
    ctx.restore();
  }
}

export function renderEnemy(
  ctx: CanvasRenderingContext2D,
  e: EnemyEntity,
  now: number
): void {
  if (e.state === CharacterState.DEATH) {
    const alpha = Math.max(0, e.deathTimer / 0.85);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(e.x, e.y);
    ctx.fillStyle = e.isBoss ? '#fb7185' : '#64748b';
    ctx.beginPath();
    ctx.arc(0, 0, e.radius * (1.2 - alpha * 0.25), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Telegraph ring for Bomber/Boss/Charger/Laser Eye
  if (e.telegraphType && e.telegraphType !== 'NONE' && (e.telegraphTimer ?? 0) > 0) {
    ctx.save();
    ctx.translate(e.x, e.y);
    if (e.telegraphType === 'SLAM' || e.telegraphType === 'RING') {
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.78)';
      ctx.fillStyle = 'rgba(244, 63, 94, 0.14)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 115, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (e.telegraphType === 'CHARGE' || e.telegraphType === 'LASER') {
      const ang = e.laserAngle ?? e.facingAngle;
      ctx.rotate(ang);
      ctx.strokeStyle =
        e.telegraphType === 'LASER'
          ? 'rgba(232, 121, 249, 0.82)'
          : 'rgba(245, 158, 11, 0.78)';
      ctx.lineWidth = e.telegraphType === 'LASER' ? 3 : 10;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(290, 0);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  drawEllipseShadow(ctx, e.x, e.y + 5, e.radius * 1.04, e.radius * 0.7, 0.36);

  ctx.save();
  ctx.translate(e.x, e.y);

  // Elite golden aura
  if (e.elite && !e.isBoss) {
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.55 + Math.sin(now * 8) * 0.25})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Boss dark crimson aura
  if (e.isBoss) {
    ctx.strokeStyle = `rgba(244, 63, 94, ${0.65 + Math.sin(now * 6) * 0.25})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.rotate(e.facingAngle);
  const flash = e.hitFlashTimer > 0;
  const chilled = e.slowTimer > 0;

  let bodyColor = '#4d7c0f';
  let accentColor = '#a3e635';
  let eyeColor = '#fef08a';

  switch (e.kind) {
    case EnemyKind.GOBLIN:
      bodyColor = '#3f6212';
      accentColor = '#84cc16';
      break;
    case EnemyKind.SKELETON:
      bodyColor = '#cbd5e1';
      accentColor = '#64748b';
      eyeColor = '#ef4444';
      break;
    case EnemyKind.BRUTE:
      bodyColor = '#7c2d12';
      accentColor = '#ea580c';
      break;
    case EnemyKind.STALKER:
      bodyColor = '#1e1b4b';
      accentColor = '#818cf8';
      eyeColor = '#c084fc';
      break;
    case EnemyKind.LANCER:
      bodyColor = '#312e81';
      accentColor = '#6366f1';
      break;
    case EnemyKind.MARKSMAN:
      bodyColor = '#7f1d1d';
      accentColor = '#f87171';
      break;
    case EnemyKind.BOMBER:
      bodyColor = '#78350f';
      accentColor = '#fb923c';
      break;
    case EnemyKind.CHARGER:
      bodyColor = '#3f3f46';
      accentColor = '#f59e0b';
      break;
    case EnemyKind.FROST_MAGE:
      bodyColor = '#0c4a6e';
      accentColor = '#38bdf8';
      eyeColor = '#bae6fd';
      break;
    case EnemyKind.SUMMONER:
      bodyColor = '#581c87';
      accentColor = '#c084fc';
      break;
    case EnemyKind.LASER_EYE:
      bodyColor = '#4c0519';
      accentColor = '#f43f5e';
      eyeColor = '#fb7185';
      break;
    case EnemyKind.VOLATILE:
      bodyColor = '#991b1b';
      accentColor = '#fde047';
      break;
    case EnemyKind.STAGE_BOSS:
      bodyColor = '#3b0764';
      accentColor = '#f43f5e';
      eyeColor = '#fde047';
      break;
  }

  if (flash) bodyColor = '#ffffff';
  else if (chilled) bodyColor = '#0284c7';

  // Main Body
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = '#090d0a';
  ctx.lineWidth = e.isBoss ? 3 : 2;
  ctx.beginPath();
  ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Horns / Armor Spikes / Weapon Silhouette
  ctx.fillStyle = accentColor;
  if (e.kind === EnemyKind.LANCER) {
    ctx.fillRect(6, 4, e.radius + 14, 3);
  } else if (e.kind === EnemyKind.MARKSMAN || e.kind === EnemyKind.FROST_MAGE) {
    ctx.fillRect(4, 5, e.radius + 8, 4);
  } else if (e.kind === EnemyKind.CHARGER || e.kind === EnemyKind.BRUTE || e.isBoss) {
    ctx.beginPath();
    ctx.moveTo(e.radius * 0.5, -e.radius * 0.7);
    ctx.lineTo(e.radius + 8, -e.radius * 0.35);
    ctx.lineTo(e.radius * 0.7, -e.radius * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(e.radius * 0.5, e.radius * 0.7);
    ctx.lineTo(e.radius + 8, e.radius * 0.35);
    ctx.lineTo(e.radius * 0.7, e.radius * 0.15);
    ctx.closePath();
    ctx.fill();
  }

  // Eyes
  ctx.fillStyle = eyeColor;
  if (e.kind === EnemyKind.LASER_EYE) {
    ctx.beginPath();
    ctx.arc(4, 0, e.radius * 0.38, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(e.radius * 0.42, -e.radius * 0.28, e.isBoss ? 4.2 : 2.3, 0, Math.PI * 2);
    ctx.arc(e.radius * 0.42, e.radius * 0.28, e.isBoss ? 4.2 : 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // HP Bar (if damaged and not full)
  if (!e.isBoss && e.hp < e.maxHp) {
    const barW = Math.max(24, e.radius * 1.8);
    const pct = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = 'rgba(9, 13, 10, 0.85)';
    ctx.fillRect(e.x - barW * 0.5, e.y - e.radius - 11, barW, 4.2);
    ctx.fillStyle = e.elite ? '#fbbf24' : '#ef4444';
    ctx.fillRect(e.x - barW * 0.5, e.y - e.radius - 11, barW * pct, 4.2);
  }
}

export function renderBullets(
  ctx: CanvasRenderingContext2D,
  bullets: BulletEntity[]
): void {
  ctx.save();
  for (const b of bullets) {
    const dx = Math.cos(b.angle);
    const dy = Math.sin(b.angle);
    const tailLen = b.isLaser ? 32 : 20;
    const tx = b.x - dx * tailLen;
    const ty = b.y - dy * tailLen;

    const grad = ctx.createLinearGradient(tx, ty, b.x, b.y);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(1, b.color);

    ctx.strokeStyle = grad;
    ctx.lineWidth = b.isCrit ? 5 : 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderEnemyProjectiles(
  ctx: CanvasRenderingContext2D,
  projectiles: EnemyProjectileEntity[],
  now: number
): void {
  if (projectiles.length === 0) return;
  ctx.save();
  for (const p of projectiles) {
    if (p.kind === 'BOMB') {
      const progress = Math.max(0, Math.min(1, 1 - p.life / p.maxLife));
      const tx = p.targetX ?? p.x;
      const ty = p.targetY ?? p.y;
      const br = p.blastRadius ?? 68;
      const pulse = 0.65 + Math.sin(now * 18) * 0.35;

      ctx.fillStyle = `rgba(239, 68, 68, ${0.08 + progress * 0.14})`;
      ctx.beginPath();
      ctx.arc(tx, ty, br, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(248, 113, 113, ${0.55 + pulse * 0.35})`;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(tx, ty, br, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const arcH = Math.sin(progress * Math.PI) * 54;
      drawEllipseShadow(ctx, p.x, p.y + 3, 7, 4, 0.36);

      ctx.fillStyle = '#292524';
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y - arcH, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      const color =
        p.kind === 'FROST_ORB'
          ? '#38bdf8'
          : p.kind === 'BOSS_ORB'
          ? '#c084fc'
          : '#f43f5e';
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function renderEffectsAndText(
  ctx: CanvasRenderingContext2D,
  slashArcs: SlashArcEffect[],
  particles: ParticleEffect[],
  floatingTexts: FloatingText[]
): void {
  for (const arc of slashArcs) {
    const a = Math.max(0, arc.life / arc.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = arc.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(arc.x, arc.y, arc.radius * (1.15 - a * 0.25), arc.angle - 0.85, arc.angle + 0.85);
    ctx.stroke();
    ctx.restore();
  }

  for (const pt of particles) {
    const a = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const ft of floatingTexts) {
    const a = Math.max(0, ft.life / ft.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `700 ${Math.round(13 * (ft.scale ?? 1))}px "JetBrains Mono", "Vazirmatn", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#090d0a';
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

export function renderVirtualJoystick(
  ctx: CanvasRenderingContext2D,
  origin: Vector2 | null,
  current: Vector2 | null
): void {
  if (!origin || !current) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(origin.x, origin.y, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const dx = current.x - origin.x;
  const dy = current.y - origin.y;
  const d = Math.hypot(dx, dy);
  const clamped = Math.min(40, d);
  const kx = d > 0.001 ? origin.x + (dx / d) * clamped : origin.x;
  const ky = d > 0.001 ? origin.y + (dy / d) * clamped : origin.y;

  ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
  ctx.beginPath();
  ctx.arc(kx, ky, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
