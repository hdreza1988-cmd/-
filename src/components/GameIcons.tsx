import { useState } from 'react';
import {
  Clock,
  Crosshair,
  Crown,
  Flame,
  Package,
  Shield,
  Skull,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import type { AchievementIconKind } from '../game/achievements';
import { WeaponId } from '../game/weapons';

interface SafeGameImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: 'HERO' | 'PORTAL' | 'CRATE' | 'MYTHIC';
}

export function SafeGameImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'HERO',
}: SafeGameImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-stone-800 via-stone-900 to-emerald-950 text-amber-400 ${className}`}
        aria-label={alt}
      >
        {fallbackIcon === 'PORTAL' ? (
          <Target className="h-7 w-7 opacity-80" />
        ) : fallbackIcon === 'CRATE' || fallbackIcon === 'MYTHIC' ? (
          <Package className="h-7 w-7 opacity-80" />
        ) : (
          <Shield className="h-7 w-7 opacity-80" />
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function WeaponVectorIcon({
  weaponId,
  className = 'h-5 w-5',
  color,
}: {
  weaponId: WeaponId;
  className?: string;
  color?: string;
}) {
  switch (weaponId) {
    case WeaponId.ORBIT_BLADES:
      return <Sparkles className={className} style={{ color }} />;
    case WeaponId.FROST_NOVA:
      return <Shield className={className} style={{ color }} />;
    case WeaponId.SHOCK_RING:
      return <Zap className={className} style={{ color }} />;
    case WeaponId.RAILGUN:
    case WeaponId.PLASMA_ORB:
      return <Flame className={className} style={{ color }} />;
    default:
      return <Crosshair className={className} style={{ color }} />;
  }
}

export function AchievementBadgeIcon({
  kind,
  className = 'h-4 w-4',
}: {
  kind: AchievementIconKind;
  className?: string;
}) {
  switch (kind) {
    case 'CROSSHAIR':
      return <Crosshair className={className} />;
    case 'POUCH':
      return <Package className={className} />;
    case 'SKULL':
      return <Skull className={className} />;
    case 'SHIELD':
      return <Shield className={className} />;
    case 'FLAME':
      return <Flame className={className} />;
    case 'CLOCK':
      return <Clock className={className} />;
    case 'CROWN':
      return <Crown className={className} />;
    case 'TROPHY':
      return <Trophy className={className} />;
  }
}
