import { ObstacleKind, type ObstacleEntity, type Vector2 } from './types';

const CHUNK_SIZE = 560;
const CLEAR_SPAWN_RADIUS = 230;

export function hash2D(x: number, y: number, seed = 1337): number {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = (h ^ (h >> 13)) * 1274126177;
  h = h ^ (h >> 16);
  return (h >>> 0) / 4294967296;
}

export class ProceduralWorld {
  private chunks = new Map<string, ObstacleEntity[]>();
  private nextObstacleId = 1;
  private worldSeed = 1337;

  reset(seed = Math.floor(Math.random() * 99999)): void {
    this.chunks.clear();
    this.nextObstacleId = 1;
    this.worldSeed = seed;
  }

  private getOrCreateChunk(cx: number, cy: number): ObstacleEntity[] {
    const key = `${cx},${cy}`;
    const existing = this.chunks.get(key);
    if (existing) return existing;

    const list: ObstacleEntity[] = [];
    const baseX = cx * CHUNK_SIZE;
    const baseY = cy * CHUNK_SIZE;
    const count = 4 + Math.floor(hash2D(cx, cy, this.worldSeed) * 4);

    for (let i = 0; i < count; i++) {
      const rx = hash2D(cx * 31 + i, cy * 17 - i, this.worldSeed + 11);
      const ry = hash2D(cx * 19 - i, cy * 43 + i, this.worldSeed + 29);
      const x = baseX + 55 + rx * (CHUNK_SIZE - 110);
      const y = baseY + 55 + ry * (CHUNK_SIZE - 110);

      if (Math.hypot(x, y) < CLEAR_SPAWN_RADIUS) continue;

      const kindRoll = hash2D(cx + i * 7, cy - i * 11, this.worldSeed + 71);
      const variant = Math.floor(
        hash2D(cx - i * 5, cy + i * 13, this.worldSeed + 97) * 3
      );
      const rot = hash2D(cx + i * 3, cy + i * 9, this.worldSeed + 53) * Math.PI * 2;
      const swayPhase = hash2D(i, cx + cy, this.worldSeed + 41) * Math.PI * 2;

      let kind = ObstacleKind.ROCK;
      let radius = 24;
      let solid = true;
      let length: number | undefined;
      let thickness: number | undefined;

      if (kindRoll < 0.25) {
        kind = ObstacleKind.BUSH;
        radius = 24;
        solid = false;
      } else if (kindRoll < 0.5) {
        kind = ObstacleKind.TREE;
        radius = 22;
        solid = true;
      } else if (kindRoll < 0.75) {
        kind = ObstacleKind.ROCK;
        radius = 23 + (variant === 0 ? 5 : 0);
        solid = true;
      } else if (kindRoll < 0.9) {
        kind = ObstacleKind.PILLAR;
        radius = 24;
        solid = true;
      } else {
        kind = ObstacleKind.RUIN_WALL;
        radius = 36;
        solid = true;
        length = 104;
        thickness = 24;
      }

      // Prevent severe overlap with earlier obstacles in chunk
      const overlaps = list.some(
        (other) => Math.hypot(other.x - x, other.y - y) < other.radius + radius + 34
      );
      if (overlaps) continue;

      list.push({
        id: this.nextObstacleId++,
        kind,
        x,
        y,
        radius,
        solid,
        rotation: rot,
        variant,
        swayPhase,
        rustle: 0,
        length,
        thickness,
      });
    }

    this.chunks.set(key, list);
    return list;
  }

  getObstaclesInView(
    centerX: number,
    centerY: number,
    halfWidth: number,
    halfHeight: number
  ): ObstacleEntity[] {
    const minCx = Math.floor((centerX - halfWidth - 120) / CHUNK_SIZE);
    const maxCx = Math.floor((centerX + halfWidth + 120) / CHUNK_SIZE);
    const minCy = Math.floor((centerY - halfHeight - 120) / CHUNK_SIZE);
    const maxCy = Math.floor((centerY + halfHeight + 120) / CHUNK_SIZE);
    const result: ObstacleEntity[] = [];

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const chunk = this.getOrCreateChunk(cx, cy);
        for (const obs of chunk) {
          if (
            Math.abs(obs.x - centerX) <= halfWidth + 120 &&
            Math.abs(obs.y - centerY) <= halfHeight + 120
          ) {
            result.push(obs);
          }
        }
      }
    }
    return result;
  }

  resolveCircleObstacles(
    pos: Vector2,
    radius: number,
    obstacles: ObstacleEntity[]
  ): Vector2 {
    let x = pos.x;
    let y = pos.y;
    for (const obs of obstacles) {
      if (!obs.solid) continue;
      if (obs.kind === ObstacleKind.RUIN_WALL && obs.length && obs.thickness) {
        const cos = Math.cos(-obs.rotation);
        const sin = Math.sin(-obs.rotation);
        const dx = x - obs.x;
        const dy = y - obs.y;
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;
        const halfL = obs.length * 0.5;
        const halfT = obs.thickness * 0.5;
        const clampX = Math.max(-halfL, Math.min(halfL, lx));
        const clampY = Math.max(-halfT, Math.min(halfT, ly));
        const distX = lx - clampX;
        const distY = ly - clampY;
        const dist = Math.hypot(distX, distY);
        if (dist < radius) {
          const push = radius - dist;
          const nx = dist > 0.001 ? distX / dist : 0;
          const ny = dist > 0.001 ? distY / dist : 1;
          const wCos = Math.cos(obs.rotation);
          const wSin = Math.sin(obs.rotation);
          x += (nx * wCos - ny * wSin) * push;
          y += (nx * wSin + ny * wCos) * push;
        }
        continue;
      }

      const dx = x - obs.x;
      const dy = y - obs.y;
      const minDist = radius + obs.radius;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist) {
        if (dist > 0.001) {
          const push = minDist - dist;
          x += (dx / dist) * push;
          y += (dy / dist) * push;
        } else {
          x += minDist;
        }
      }
    }
    return { x, y };
  }

  pointHitsSolidObstacle(
    px: number,
    py: number,
    radius: number,
    obstacles: ObstacleEntity[]
  ): boolean {
    for (const obs of obstacles) {
      if (!obs.solid) continue;
      if (obs.kind === ObstacleKind.RUIN_WALL && obs.length && obs.thickness) {
        const cos = Math.cos(-obs.rotation);
        const sin = Math.sin(-obs.rotation);
        const dx = px - obs.x;
        const dy = py - obs.y;
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;
        if (
          Math.abs(lx) <= obs.length * 0.5 + radius &&
          Math.abs(ly) <= obs.thickness * 0.5 + radius
        ) {
          return true;
        }
        continue;
      }
      if (Math.hypot(px - obs.x, py - obs.y) <= obs.radius + radius) {
        return true;
      }
    }
    return false;
  }

  hasLineOfSight(
    ax: number,
    ay: number,
    bx: number,
    by: number,
    obstacles: ObstacleEntity[]
  ): boolean {
    const dist = Math.hypot(bx - ax, by - ay);
    if (dist < 10) return true;
    const steps = Math.max(4, Math.ceil(dist / 26));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = ax + (bx - ax) * t;
      const py = ay + (by - ay) * t;
      if (this.pointHitsSolidObstacle(px, py, 3, obstacles)) {
        return false;
      }
    }
    return true;
  }
}
