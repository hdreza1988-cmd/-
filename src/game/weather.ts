import type { BiomePalette } from './biomes';
import type { WeatherKind } from './types';

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

export class WeatherSystem {
  private particles: WeatherParticle[] = [];
  private kind: WeatherKind = 'CLEAR';

  constructor(count = 42) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.04,
        vy: 0.05 + Math.random() * 0.14,
        size: 1.4 + Math.random() * 2.2,
        alpha: 0.22 + Math.random() * 0.42,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  setWeatherForBiome(biomeId: BiomePalette['id']): WeatherKind {
    switch (biomeId) {
      case 'FROST_WASTES':
        this.kind = 'SNOW';
        break;
      case 'AUTUMN_WOODS':
        this.kind = 'RAIN';
        break;
      case 'ASHEN_RUINS':
        this.kind = 'ASH';
        break;
      case 'CRIMSON_ABYSS':
        this.kind = 'MYSTIC';
        break;
      default:
        this.kind = 'CLEAR';
        break;
    }
    return this.kind;
  }

  getKind(): WeatherKind {
    return this.kind;
  }

  update(dt: number): void {
    const speedScale =
      this.kind === 'RAIN'
        ? 2.8
        : this.kind === 'SNOW'
        ? 0.9
        : this.kind === 'ASH'
        ? -0.55
        : this.kind === 'MYSTIC'
        ? -0.35
        : 0.4;

    for (const p of this.particles) {
      p.phase += dt * 2.1;
      p.x += (p.vx + Math.sin(p.phase) * 0.015) * dt;
      p.y += p.vy * speedScale * dt;
      if (p.x < -0.05) p.x += 1.1;
      if (p.x > 1.05) p.x -= 1.1;
      if (p.y < -0.05) p.y += 1.1;
      if (p.y > 1.05) p.y -= 1.1;
    }
  }

  render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    biome: BiomePalette
  ): void {
    if (this.kind === 'CLEAR') {
      // Soft ambient floating forest motes
      ctx.save();
      for (const p of this.particles.slice(0, 20)) {
        ctx.fillStyle = `rgba(${biome.dustColorRgb}, ${p.alpha * 0.45})`;
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.size * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    ctx.save();
    for (const p of this.particles) {
      const px = p.x * width;
      const py = p.y * height;
      if (this.kind === 'RAIN') {
        ctx.strokeStyle = `rgba(${biome.snowColorRgb}, ${p.alpha * 0.45})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - 4, py + 11);
        ctx.stroke();
      } else if (this.kind === 'SNOW') {
        ctx.fillStyle = `rgba(${biome.snowColorRgb}, ${p.alpha * 0.72})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.kind === 'ASH' || this.kind === 'MYSTIC') {
        ctx.fillStyle = `rgba(${biome.dustColorRgb}, ${p.alpha * 0.68})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size * 1.05, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
