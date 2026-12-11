import avatarCyberSniper from '../assets/images/avatar_cyber_sniper_1794832118792.jpg';
import avatarFrostWarden from '../assets/images/avatar_frost_warden_1794832118963.jpg';
import avatarPyroKnight from '../assets/images/avatar_pyro_knight_1794832118565.jpg';
import avatarShadowRonin from '../assets/images/avatar_shadow_ronin_1794832119288.jpg';
import heroGunnerPortrait from '../assets/images/hero_gunner_portrait_1794829608018.jpg';
import type { AppLanguage } from './i18n';

export type AvatarId =
  | 'hero_gunner'
  | 'cyber_sniper'
  | 'frost_warden'
  | 'pyro_knight'
  | 'shadow_ronin';

export type JoystickMode = 'DYNAMIC' | 'FIXED' | 'AUTO_AIM';

export interface AvatarOption {
  id: AvatarId;
  labelFa: string;
  labelEn: string;
  image: string;
  accentColor: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  {
    id: 'hero_gunner',
    labelFa: 'تک‌تیرانداز طلایی',
    labelEn: 'Golden Gunner',
    image: heroGunnerPortrait,
    accentColor: '#f59e0b',
  },
  {
    id: 'cyber_sniper',
    labelFa: 'سایبر اسنایپر',
    labelEn: 'Cyber Sniper',
    image: avatarCyberSniper,
    accentColor: '#38bdf8',
  },
  {
    id: 'frost_warden',
    labelFa: 'نگهبان یخ',
    labelEn: 'Frost Warden',
    image: avatarFrostWarden,
    accentColor: '#67e8f9',
  },
  {
    id: 'pyro_knight',
    labelFa: 'شوالیه آتش',
    labelEn: 'Pyro Knight',
    image: avatarPyroKnight,
    accentColor: '#fb923c',
  },
  {
    id: 'shadow_ronin',
    labelFa: 'رونین سایه',
    labelEn: 'Shadow Ronin',
    image: avatarShadowRonin,
    accentColor: '#c084fc',
  },
];

export function getAvatarOption(id?: string): AvatarOption {
  return AVATAR_OPTIONS.find((opt) => opt.id === id) ?? AVATAR_OPTIONS[0];
}

export interface PlayerProfileSettings {
  playerName: string;
  avatarId: AvatarId;
  language: AppLanguage;
  muted: boolean;
  volume: number;
  joystickMode: JoystickMode;
  hapticsEnabled: boolean;
}

const PROFILE_STORAGE_KEY = 'boundless_gunner_profile_v2';

const DEFAULT_PROFILE: PlayerProfileSettings = {
  playerName: 'تفنگدار بی‌نام',
  avatarId: 'hero_gunner',
  language: 'fa',
  muted: false,
  volume: 0.78,
  joystickMode: 'DYNAMIC',
  hapticsEnabled: true,
};

export function sanitizePlayerName(raw: string, fallback = 'تفنگدار بی‌نام'): string {
  const cleaned = raw.replace(/[<>{}[\]]/g, '').trim().slice(0, 24);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function loadPlayerProfile(): PlayerProfileSettings {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw) as Partial<PlayerProfileSettings>;
    const validAvatar = AVATAR_OPTIONS.some((a) => a.id === parsed.avatarId)
      ? (parsed.avatarId as AvatarId)
      : DEFAULT_PROFILE.avatarId;
    const validLang: AppLanguage =
      parsed.language === 'fa' || parsed.language === 'en' || parsed.language === 'ar'
        ? parsed.language
        : DEFAULT_PROFILE.language;
    const validJoystick: JoystickMode =
      parsed.joystickMode === 'DYNAMIC' ||
      parsed.joystickMode === 'FIXED' ||
      parsed.joystickMode === 'AUTO_AIM'
        ? parsed.joystickMode
        : DEFAULT_PROFILE.joystickMode;
    return {
      playerName: sanitizePlayerName(parsed.playerName ?? '', DEFAULT_PROFILE.playerName),
      avatarId: validAvatar,
      language: validLang,
      muted: Boolean(parsed.muted),
      volume:
        typeof parsed.volume === 'number'
          ? Math.max(0, Math.min(1, parsed.volume))
          : DEFAULT_PROFILE.volume,
      joystickMode: validJoystick,
      hapticsEnabled:
        typeof parsed.hapticsEnabled === 'boolean'
          ? parsed.hapticsEnabled
          : DEFAULT_PROFILE.hapticsEnabled,
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function savePlayerProfile(profile: PlayerProfileSettings): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}
