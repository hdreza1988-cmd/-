import {
  Crosshair,
  Flame,
  Heart,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../game/achievements';
import type { AppLanguage } from '../game/i18n';
import type { JoystickMode } from '../game/profile';
import { getEnemyConfig } from '../game/stages';
import {
  EnemyKind,
  GamePhase,
  type GunUpgradeFocus,
  type HudSnapshot,
} from '../game/types';
import { RARITY_META, WEAPON_DEFS } from '../game/weapons';
import { AchievementBadgeIcon, WeaponVectorIcon } from './GameIcons';

interface InGameHudProps {
  hud: HudSnapshot;
  lang: AppLanguage;
  isTouchDevice: boolean;
  muted: boolean;
  joystickMode: JoystickMode;
  isSignedIn: boolean;
  authBusy: boolean;
  scoreSyncStatus: 'IDLE' | 'SAVING' | 'SAVED' | 'ERROR';
  onTogglePause: () => void;
  onSelectWeaponIndex: (index: number) => void;
  onCyclePrimaryWeapon: () => void;
  onDash: () => void;
  onReload: () => void;
  onToggleMute: () => void;
  onChangeJoystickMode: (mode: JoystickMode) => void;
  onToggleUpgradeFocus: (focus: GunUpgradeFocus) => void;
  onChooseDraft: (offerId: string) => void;
  onStartStage: () => void;
  onReturnTitle: () => void;
  onGoogleSignIn: () => void;
  onOpenLeaderboard: () => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function InGameHud({
  hud,
  lang,
  muted,
  joystickMode,
  isSignedIn,
  authBusy,
  scoreSyncStatus,
  onTogglePause,
  onSelectWeaponIndex,
  onCyclePrimaryWeapon,
  onDash,
  onReload,
  onToggleMute,
  onChangeJoystickMode,
  onToggleUpgradeFocus,
  onChooseDraft,
  onStartStage,
  onReturnTitle,
  onGoogleSignIn,
  onOpenLeaderboard,
}: InGameHudProps) {
  if (hud.phase === GamePhase.TITLE) return null;

  const isEn = lang === 'en';
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const ammoPct = Math.max(
    0,
    Math.min(100, (hud.ammoInMag / Math.max(1, hud.magazineSize)) * 100)
  );
  const gunSlots = hud.weaponSlots.filter((w) => !WEAPON_DEFS[w.weaponId].isAutoOrbit);
  const bossPct = Math.max(
    0,
    Math.min(100, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100)
  );

  return (
    <div
      dir={isEn ? 'ltr' : 'rtl'}
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between"
      style={{
        paddingTop: 'max(0.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(0.6rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.6rem, env(safe-area-inset-right))',
      }}
    >
      {/* Top Tactical HUD Strip */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          {/* HP + Overdrive + Ammo Card */}
          <div className="pointer-events-auto flex min-w-[175px] max-w-[230px] flex-col gap-1.5 rounded-xl border border-stone-700/70 bg-[#121814]/88 p-2.5 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1 font-bold text-emerald-400">
                <Heart className="h-3.5 w-3.5 fill-emerald-400/20" />
                <span className="font-num">
                  {hud.hp}/{hud.maxHp}
                </span>
              </div>
              {hud.inBunker && (
                <span className="inline-flex items-center gap-1 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">
                  <Shield className="h-3 w-3" />
                  پناهگاه
                </span>
              )}
              {hud.overdriveActive && (
                <span className="inline-flex items-center gap-1 rounded bg-amber-500/25 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                  <Zap className="h-3 w-3" />
                  اُوِردرایو
                </span>
              )}
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-stone-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all duration-150"
                style={{ width: `${hpPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] text-stone-300">
              <span className="font-num">
                {hud.reloading
                  ? isEn
                    ? 'Reloading...'
                    : 'تعویض خشاب...'
                  : `${hud.ammoInMag}/${hud.magazineSize}`}
              </span>
              <span className="font-num text-amber-300">
                {hud.comboCount > 1 ? `x${hud.comboCount}` : `LV ${hud.wave}`}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-800">
              <div
                className={`h-full rounded-full transition-all duration-100 ${
                  hud.reloading ? 'bg-amber-400' : 'bg-sky-400'
                }`}
                style={{
                  width: `${hud.reloading ? hud.reloadProgress * 100 : ammoPct}%`,
                }}
              />
            </div>
          </div>

          {/* Center Wave / Score / Timer */}
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-3 rounded-xl border border-stone-700/70 bg-[#121814]/88 px-3 py-1.5 backdrop-blur-md">
              <div className="text-center">
                <div className="text-[10px] text-stone-400">
                  {isEn ? 'Score' : 'امتیاز'}
                </div>
                <div className="font-num text-sm font-extrabold text-amber-400">
                  {hud.score}
                </div>
              </div>
              <div className="h-6 w-px bg-stone-700/80" />
              <div className="text-center">
                <div className="text-[10px] text-stone-400">
                  {hud.isInfiniteMode ? `موج ${hud.wave}` : hud.biomeNameFa}
                </div>
                <div className="font-num text-xs font-bold text-stone-100">
                  {formatTime(hud.elapsedSeconds)}
                  {!hud.isInfiniteMode && ` / ${formatTime(hud.stageDurationSeconds)}`}
                </div>
              </div>
              <div className="h-6 w-px bg-stone-700/80" />
              <div className="text-center">
                <div className="text-[10px] text-stone-400">
                  {isEn ? 'Kills' : 'شکار'}
                </div>
                <div className="font-num text-xs font-bold text-rose-300">
                  {hud.kills}
                </div>
              </div>
            </div>

            {hud.bannerTextFa && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-950/85 px-3 py-1 text-xs font-bold text-amber-200 shadow-lg backdrop-blur-sm">
                {hud.bannerTextFa}
              </div>
            )}

            {hud.activeEvent && (
              <div className="flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-950/85 px-2.5 py-1 text-[11px] font-bold text-cyan-200 backdrop-blur-sm">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                <span>{isEn ? hud.activeEvent.titleEn : hud.activeEvent.titleFa}</span>
                <span className="font-num text-cyan-300">
                  {Math.ceil(hud.activeEvent.remainingSeconds)}s
                </span>
              </div>
            )}
          </div>

          {/* Pause & Mute */}
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label="صدا"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-700/80 bg-[#121814]/88 text-stone-200 backdrop-blur-md active:scale-95"
            >
              {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={onTogglePause}
              aria-label="توقف"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-700/80 bg-[#121814]/88 text-amber-400 backdrop-blur-md active:scale-95"
            >
              {hud.phase === GamePhase.PAUSED ? (
                <Play className="h-5 w-5" />
              ) : (
                <Pause className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Boss Bar */}
        {hud.bossActive && (
          <div className="mx-auto w-full max-w-md rounded-xl border border-rose-500/50 bg-[#1a0d12]/90 px-3 py-1.5 backdrop-blur-md">
            <div className="mb-1 flex items-center justify-between text-xs font-extrabold text-rose-300">
              <span>{hud.bossNameFa}</span>
              <span className="font-num">
                {hud.bossHp} / {hud.bossMaxHp}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-900">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-600 to-amber-500 transition-all duration-150"
                style={{ width: `${bossPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Right Weapon Switcher + Mobile Action Controls */}
      {hud.phase === GamePhase.PLAYING && (
        <div className="flex items-end justify-end">
          <div className="pointer-events-auto flex flex-col items-end gap-2">
            {/* Weapon Switch Slots */}
            {hud.weaponSlots.length > 0 && (
              <div className="flex items-center gap-1.5 rounded-xl border border-stone-700/70 bg-[#121814]/85 p-1.5 backdrop-blur-md">
                {hud.weaponSlots.map((slot, idx) => {
                  const isAutoOrbit = WEAPON_DEFS[slot.weaponId].isAutoOrbit;
                  return (
                    <button
                      key={slot.uid}
                      type="button"
                      disabled={Boolean(isAutoOrbit)}
                      onClick={() => onSelectWeaponIndex(idx)}
                      className={`flex min-h-[42px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-all active:scale-95 ${
                        slot.isPrimary
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200 shadow-sm'
                          : isAutoOrbit
                          ? 'border-purple-500/35 bg-purple-950/35 text-purple-200 opacity-85'
                          : 'border-stone-700 bg-stone-800/80 text-stone-300 hover:border-stone-500'
                      }`}
                    >
                      <WeaponVectorIcon
                        weaponId={slot.weaponId}
                        className="h-4 w-4"
                        color={slot.color}
                      />
                      <span className="max-w-[72px] truncate">
                        {isEn ? slot.nameEn : slot.nameFa}
                      </span>
                    </button>
                  );
                })}
                {gunSlots.length > 1 && (
                  <button
                    type="button"
                    onClick={onCyclePrimaryWeapon}
                    aria-label="تعویض سلاح"
                    className="flex h-[42px] w-[42px] items-center justify-center rounded-lg border border-amber-500/50 bg-amber-500/15 text-amber-300 active:scale-95"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            {/* Reload & Dash Buttons */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onReload}
                className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl border border-stone-600 bg-[#17211c]/90 text-stone-200 shadow-lg backdrop-blur-md active:scale-95"
              >
                <RefreshCw
                  className={`h-5 w-5 ${hud.reloading ? 'animate-spin text-amber-400' : ''}`}
                />
                <span className="mt-0.5 text-[10px] font-bold">
                  {isEn ? 'Reload' : 'خشاب'}
                </span>
              </button>

              <button
                type="button"
                onClick={onDash}
                disabled={!hud.dashReady}
                className={`relative flex h-16 w-16 flex-col items-center justify-center overflow-hidden rounded-2xl border shadow-lg backdrop-blur-md active:scale-95 ${
                  hud.dashReady
                    ? 'border-sky-400 bg-sky-500/25 text-sky-100'
                    : 'border-stone-700 bg-stone-900/85 text-stone-400'
                }`}
              >
                <div
                  className="absolute bottom-0 left-0 right-0 bg-sky-500/20 transition-all"
                  style={{ height: `${hud.dashCooldownRatio * 100}%` }}
                />
                <Wind className="relative z-10 h-6 w-6" />
                <span className="relative z-10 mt-0.5 text-[10px] font-extrabold">
                  {isEn ? 'Dash' : 'جهش'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAUSE MODAL */}
      {hud.phase === GamePhase.PAUSED && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#090d0a]/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-stone-700 bg-[#161e19] p-5 shadow-2xl">
            <h2 className="text-center text-xl font-extrabold text-amber-400">
              {isEn ? 'Battle Paused' : 'توقف نبرد'}
            </h2>
            <p className="mt-1 text-center text-xs text-stone-400">
              {isEn ? hud.stageNameEn : hud.stageNameFa}
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <div className="mb-1.5 text-xs font-bold text-stone-300">
                  اولویت ارتقای سلاح
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['AUTO', 'FIRE_RATE', 'PENETRATION'] as GunUpgradeFocus[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => onToggleUpgradeFocus(f)}
                      className={`min-h-[40px] rounded-lg border px-2 py-1 text-xs font-bold ${
                        hud.preferredUpgrade === f
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-stone-700 bg-stone-800/80 text-stone-300'
                      }`}
                    >
                      {f === 'AUTO' ? 'خودکار' : f === 'FIRE_RATE' ? 'سرعت شلیک' : 'نفوذ'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-xs font-bold text-stone-300">
                  نوع جوی‌استیک لمسی
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['DYNAMIC', 'FIXED'] as JoystickMode[]).map((jm) => (
                    <button
                      key={jm}
                      type="button"
                      onClick={() => onChangeJoystickMode(jm)}
                      className={`min-h-[40px] rounded-lg border px-2 py-1 text-xs font-bold ${
                        joystickMode === jm
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-stone-700 bg-stone-800/80 text-stone-300'
                      }`}
                    >
                      {jm === 'DYNAMIC' ? 'شناور (پویا)' : 'ثابت پایین چپ'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={onTogglePause}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 text-sm font-extrabold text-stone-950 hover:bg-amber-400"
              >
                <Play className="h-4 w-4" />
                <span>{isEn ? 'Resume' : 'ادامه نبرد'}</span>
              </button>
              <button
                type="button"
                onClick={onStartStage}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-stone-700 bg-stone-800 text-sm font-bold text-stone-200 hover:bg-stone-700"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{isEn ? 'Restart Stage' : 'شروع مجدد مرحله'}</span>
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="flex min-h-[42px] w-full items-center justify-center rounded-xl text-sm font-semibold text-stone-400 hover:text-stone-200"
              >
                {isEn ? 'Return to Lobby' : 'بازگشت به لابی اصلی'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3-CARD TREASURE DRAFT CHOICE MODAL */}
      {hud.phase === GamePhase.DRAFT_CHOICE && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#090d0a]/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-amber-500/40 bg-[#161e19] p-5 shadow-2xl">
            <div className="flex items-center justify-center gap-2 text-amber-400">
              <Sparkles className="h-5 w-5" />
              <h2 className="text-lg font-extrabold sm:text-xl">
                صندوق گنج باز شد — یک کارت قدرت انتخاب کنید
              </h2>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {hud.draftOffers.map((offer) => (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => onChooseDraft(offer.id)}
                  className="flex flex-col items-start justify-between rounded-xl border border-stone-700 bg-stone-900/80 p-4 text-right transition-all hover:border-amber-400 hover:bg-stone-800 active:scale-[0.98]"
                >
                  <div>
                    <span
                      className="inline-block rounded px-2 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor: `${offer.accentColor}22`,
                        color: offer.accentColor,
                      }}
                    >
                      {offer.tagFa}
                    </span>
                    <h3 className="mt-2 text-sm font-extrabold text-stone-100">
                      {isEn ? offer.titleEn : offer.titleFa}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-300">
                      {isEn ? offer.descEn : offer.descFa}
                    </p>
                  </div>
                  <div className="mt-4 w-full rounded-lg bg-amber-500/15 py-2 text-center text-xs font-extrabold text-amber-300">
                    انتخاب کارت
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VICTORY / GAME OVER MODAL */}
      {(hud.phase === GamePhase.GAME_OVER || hud.phase === GamePhase.VICTORY) && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#090d0a]/85 p-4 backdrop-blur-sm">
          <div className="scroll-touch max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-stone-700 bg-[#161e19] p-5 shadow-2xl">
            <h2
              className={`text-center text-2xl font-extrabold ${
                hud.phase === GamePhase.VICTORY ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {hud.phase === GamePhase.VICTORY
                ? 'پیروزی در نبرد!'
                : 'تفنگدار از پا درآمد'}
            </h2>
            <p className="mt-1 text-center text-xs text-stone-400">
              {isEn ? hud.stageNameEn : hud.stageNameFa}
            </p>

            <div className="my-4 grid grid-cols-3 gap-2 border-y border-stone-800 py-3 text-center">
              <div>
                <div className="text-[11px] text-stone-400">امتیاز نهایی</div>
                <div className="font-num text-lg font-extrabold text-amber-400">
                  {hud.score}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-stone-400">دشمنان</div>
                <div className="font-num text-lg font-extrabold text-stone-100">
                  {hud.kills}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-stone-400">زمان بقا</div>
                <div className="font-num text-lg font-extrabold text-sky-300">
                  {formatTime(hud.elapsedSeconds)}
                </div>
              </div>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-stone-800 bg-stone-900/60 p-3 text-xs">
              <div className="flex items-center justify-between text-amber-300">
                <span>سکه کسب‌شده:</span>
                <span className="font-num font-bold">+{hud.coinsEarned}</span>
              </div>
              <div className="flex items-center justify-between text-cyan-300">
                <span>الماس کسب‌شده:</span>
                <span className="font-num font-bold">+{hud.gemsEarned}</span>
              </div>
            </div>

            {/* Enemy Kill Breakdown */}
            <div className="mb-4 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-stone-300">
              {[
                EnemyKind.GOBLIN,
                EnemyKind.SKELETON,
                EnemyKind.STALKER,
                EnemyKind.LANCER,
                EnemyKind.BRUTE,
                EnemyKind.MARKSMAN,
                EnemyKind.BOMBER,
                EnemyKind.CHARGER,
              ].map((k) => (
                <div key={k} className="flex items-center justify-between">
                  <span>{getEnemyConfig(k).labelFa}</span>
                  <span className="font-num font-semibold text-stone-100">
                    {hud.killsByKind[k] ?? 0}
                  </span>
                </div>
              ))}
            </div>

            {hud.sessionUnlockedAchievementIds.length > 0 && (
              <div className="mb-4 border-t border-stone-800 pt-3">
                <div className="mb-1.5 text-xs font-bold text-amber-300">
                  مدال‌های جدید این نبرد:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {hud.sessionUnlockedAchievementIds.map((id) => {
                    const ach = ACHIEVEMENTS.find((a) => a.id === id);
                    if (!ach) return null;
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-950/50 px-2 py-0.5 text-[11px] font-bold text-amber-200"
                      >
                        <AchievementBadgeIcon kind={ach.icon} className="h-3 w-3" />
                        <span>{ach.titleFa}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Leaderboard Cloud Sync Strip */}
            <div className="mb-4 rounded-xl border border-stone-800 bg-stone-900/70 p-3 text-xs">
              {isSignedIn ? (
                <div className="flex items-center justify-between">
                  <span className="text-stone-300">
                    {scoreSyncStatus === 'SAVING'
                      ? 'در حال ثبت رکورد در جدول جهانی...'
                      : scoreSyncStatus === 'SAVED'
                      ? 'امتیاز در جدول جهانی ثبت شد'
                      : scoreSyncStatus === 'ERROR'
                      ? 'خطا در ثبت رکورد ابری'
                      : `رکورد شما: ${hud.bestScore}`}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenLeaderboard}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1.5 font-bold text-amber-300"
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    <span>جدول رده‌بندی</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-stone-400">
                    برای ثبت در رتبه‌بندی جهانی وارد شوید
                  </span>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onGoogleSignIn}
                    className="shrink-0 rounded-lg bg-amber-500 px-3 py-1.5 font-bold text-stone-950 disabled:opacity-50"
                  >
                    ورود گوگل
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onStartStage}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 text-sm font-extrabold text-stone-950 hover:bg-amber-400"
              >
                <Crosshair className="h-4 w-4" />
                <span>بازی دوباره</span>
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="flex min-h-[42px] w-full items-center justify-center rounded-xl border border-stone-700 bg-stone-800 text-sm font-bold text-stone-200 hover:bg-stone-700"
              >
                بازگشت به منوی اصلی
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
