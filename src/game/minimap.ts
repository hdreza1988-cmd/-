import type { BiomePalette } from './biomes';
import type {
  BunkerZoneEntity,
  EnemyEntity,
  PouchEntity,
  TreasureChestEntity,
} from './types';

const RADAR_WORLD_RADIUS = 1350;

export function renderRadarMinimap(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  playerX: number,
  playerY: number,
  enemies: EnemyEntity[],
  pouches: PouchEntity[],
  chests: TreasureChestEntity[],
  bunkers: BunkerZoneEntity[],
  biome: BiomePalette
): void {
  const compact = Math.min(width, height) < 640;
  const veryShort = height < 460;
  const radius = veryShort ? 36 : compact ? 42 : 62;
  const margin = compact ? 12 : 20;
  const cx = margin + radius;
  const cy = height - margin - radius - (veryShort ? 10 : 16);
  const scale = radius / RADAR_WORLD_RADIUS;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(13, 19, 15, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.clip();

  // Inner range ring
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
  ctx.stroke();

  // Crosshair ticks
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy);
  ctx.lineTo(cx + radius, cy);
  ctx.moveTo(cx, cy - radius);
  ctx.lineTo(cx, cy + radius);
  ctx.stroke();

  // Bunkers
  for (const b of bunkers) {
    if (b.completed) continue;
    const bx = cx + (b.x - playerX) * scale;
    const by = cy + (b.y - playerY) * scale;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bx, by, Math.max(4, b.radius * scale), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Treasure chests
  for (const c of chests) {
    if (c.opened) continue;
    const rx = cx + (c.x - playerX) * scale;
    const ry = cy + (c.y - playerY) * scale;
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(rx - 3, ry - 3, 6, 6);
  }

  // Heal pouches
  for (const p of pouches) {
    const px = cx + (p.x - playerX) * scale;
    const py = cy + (p.y - playerY) * scale;
    ctx.fillStyle = p.kind === 'HEAL' ? '#34d399' : '#fcd34d';
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Enemies
  for (const e of enemies) {
    if (e.state === 'DEATH') continue;
    const ex = cx + (e.x - playerX) * scale;
    const ey = cy + (e.y - playerY) * scale;
    if (e.isBoss) {
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(ex, ey, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (e.elite) {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Player center marker
  ctx.fillStyle = biome.accentSpotColor;
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
