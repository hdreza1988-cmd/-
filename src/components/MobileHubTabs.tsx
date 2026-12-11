import {
  Award,
  Backpack,
  CheckCircle2,
  Coins,
  Gem,
  Lock,
  Play,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Wrench,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import heroGunnerPortrait from '../assets/images/hero_gunner_portrait_1794829608018.jpg';
import mythicWeaponCrate from '../assets/images/mythic_weapon_crate_1794829609540.jpg';
import stageArenaPortal from '../assets/images/stage_arena_portal_1794829608561.jpg';
import supplyWeaponCrate from '../assets/images/supply_weapon_crate_1794829609451.jpg';
import { ACHIEVEMENTS } from '../game/achievements';
import { type AppLanguage, TRANSLATIONS } from '../game/i18n';
import {
  DAILY_BONUS_GEMS,
  DAILY_BONUS_TARGET,
  DAILY_MISSION_DEFS,
  type DailyMissionState,
} from '../game/missions';
import type { CrateKind, PlayerMetaState } from '../game/progression';
import { STAGES, type StageConfig } from '../game/stages';
import {
  computeWeaponStats,
  getNextRarity,
  RARITY_META,
  RARITY_ORDER,
  WEAPON_DEFS,
  type OwnedWeapon,
  type WeaponId,
} from '../game/weapons';
import { AchievementBadgeIcon, SafeGameImage, WeaponVectorIcon } from './GameIcons';

export type LobbyTab = 'BATTLE' | 'MISSIONS' | 'SHOP' | 'BAG' | 'MEDALS';

export interface RadarDatum {
  stat: string;
  value: number;
  fullMark: number;
}

interface MobileHubTabsProps {
  activeTab: LobbyTab;
  lang: AppLanguage;
  meta: PlayerMetaState;
  selectedStage: StageConfig;
  nextStageBenchmark: number;
  equippedWeapons: OwnedWeapon[];
  sortedInventory: OwnedWeapon[];
  teamPower: number;
  avatarImage: string;
  resolvedPlayerName: string;
  currentMissions: DailyMissionState;
  completedMissions: number;
  revealedDrop: OwnedWeapon | null;
  mergeMode: boolean;
  mergeSelection: string[];
  mergePairs: Array<[OwnedWeapon, OwnedWeapon]>;
  bagRadarData: RadarDatum[];
  unlockedAchievementIds: string[];
  onSetActiveTab: (tab: LobbyTab) => void;
  onOpenMenu: () => void;
  onSelectStage: (stageId: number) => void;
  onStartStage: () => void;
  onSetPrimaryWeapon: (uid: string) => void;
  onClaimDailyBonus: () => void;
  onClaimMission: (missionId: string) => void;
  onDismissReveal: () => void;
  onOpenCrate: (kind: CrateKind) => void;
  onBuyDirect: (weaponId: WeaponId) => void;
  onUpgradeItem: (uid: string) => void;
  onToggleEquip: (uid: string) => void;
  onQuickMerge: (uidA: string, uidB: string) => void;
  onToggleMergeMode: () => void;
  onSelectForMerge: (uid: string) => void;
  onConfirmManualMerge: () => void;
}

export function MobileHubTabs({
  activeTab,
  lang,
  meta,
  selectedStage,
  nextStageBenchmark,
  equippedWeapons,
  sortedInventory,
  teamPower,
  avatarImage,
  resolvedPlayerName,
  currentMissions,
  completedMissions,
  revealedDrop,
  mergeMode,
  mergeSelection,
  mergePairs,
  bagRadarData,
  unlockedAchievementIds,
  onSetActiveTab,
  onOpenMenu,
  onSelectStage,
  onStartStage,
  onSetPrimaryWeapon,
  onClaimDailyBonus,
  onClaimMission,
  onDismissReveal,
  onOpenCrate,
  onBuyDirect,
  onUpgradeItem,
  onToggleEquip,
  onQuickMerge,
  onToggleMergeMode,
  onSelectForMerge,
  onConfirmManualMerge,
}: MobileHubTabsProps) {
  const tr = TRANSLATIONS[lang];
  const isEn = lang === 'en';
  const powerRatio = Math.min(
    100,
    Math.round((teamPower / Math.max(1, nextStageBenchmark)) * 100)
  );

  return (
    <div
      dir={tr.dir}
      className="fixed inset-0 z-10 flex flex-col bg-[#101613]/94 text-stone-100 backdrop-blur-sm"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {/* Compact Top App Header */}
      <header className="shrink-0 border-b border-stone-800/90 bg-[#141c18]/95 px-3 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <SafeGameImage
              src={avatarImage || heroGunnerPortrait}
              alt={resolvedPlayerName}
              className="h-10 w-10 rounded-xl border border-amber-500/50 object-cover"
            />
            <div>
              <h1 className="text-sm font-extrabold text-amber-400 sm:text-base">
                {tr.gameTitle}
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-stone-400">
                <span>{resolvedPlayerName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-num text-emerald-300">قدرت {teamPower}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-950/35 px-2.5 py-1 text-xs font-extrabold text-amber-300">
              <Coins className="h-3.5 w-3.5" />
              <span className="font-num">{meta.coins}</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-950/35 px-2.5 py-1 text-xs font-extrabold text-cyan-300">
              <Gem className="h-3.5 w-3.5" />
              <span className="font-num">{meta.gems}</span>
            </div>
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label={tr.menuBtn}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-700 bg-stone-800/90 text-stone-200 hover:bg-stone-700"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Scrollable Hub Content */}
      <main className="scroll-touch flex-1 overflow-y-auto px-3 py-4 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-4">
          {activeTab === 'BATTLE' && (
            <div className="grid gap-4 lg:grid-cols-12">
              {/* Hero Stage Banner + Start CTA */}
              <div className="space-y-3 lg:col-span-7">
                <div className="relative overflow-hidden rounded-2xl border border-stone-700/80 bg-[#17211c] shadow-xl">
                  <SafeGameImage
                    src={stageArenaPortal}
                    alt={selectedStage.nameFa}
                    fallbackIcon="PORTAL"
                    className="h-44 w-full object-cover sm:h-52"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101613] via-[#101613]/65 to-transparent" />
                  <div className="relative -mt-20 space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-amber-300">
                      <span className="font-bold">
                        {selectedStage.isInfiniteMode
                          ? 'عرصه رقابت جهانی'
                          : `مرحله ${selectedStage.id}`}
                      </span>
                      <span className="font-num text-stone-300">
                        قدرت پیشنهادی: {selectedStage.recommendedPower}
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold text-stone-50 sm:text-xl">
                      {isEn ? selectedStage.nameEn : selectedStage.nameFa}
                    </h2>
                    <p className="text-xs leading-relaxed text-stone-300">
                      {isEn ? selectedStage.descEn : selectedStage.descFa}
                    </p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={onStartStage}
                        className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 text-base font-extrabold text-stone-950 shadow-lg shadow-amber-500/20 transition-transform hover:bg-amber-400 active:scale-[0.98]"
                      >
                        <Play className="h-5 w-5 fill-stone-950" />
                        <span>شروع نبرد</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Equipped Loadout Quick Bar */}
                <div className="rounded-2xl border border-stone-800 bg-[#151e19] p-3.5">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-extrabold text-stone-200">
                      سلاح‌های فعال میدان نبرد ({equippedWeapons.length}/۴)
                    </span>
                    <span className="font-num text-emerald-300">
                      آمادگی: {powerRatio}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {equippedWeapons.map((w) => {
                      const def = WEAPON_DEFS[w.weaponId];
                      const rMeta = RARITY_META[w.rarity];
                      return (
                        <button
                          key={w.uid}
                          type="button"
                          onClick={() => onSetPrimaryWeapon(w.uid)}
                          className={`flex flex-col items-start rounded-xl border p-2.5 text-right transition-all ${
                            w.isPrimary
                              ? 'border-amber-400 bg-amber-500/15'
                              : `${rMeta.borderClass} bg-stone-900/70`
                          }`}
                        >
                          <div className="flex w-full items-center justify-between">
                            <WeaponVectorIcon
                              weaponId={w.weaponId}
                              className="h-4 w-4"
                              color={def.color}
                            />
                            <span className="font-num text-[10px] font-bold text-stone-300">
                              LV {w.level}
                            </span>
                          </div>
                          <div className="mt-1.5 truncate text-xs font-bold text-stone-100">
                            {isEn ? def.nameEn : def.nameFa}
                          </div>
                          <div className="mt-0.5 text-[10px] text-amber-300">
                            {w.isPrimary ? 'سلاح اصلی' : 'پشتیبان (تغییر)'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Stage Selector List */}
              <div className="space-y-2.5 lg:col-span-5">
                <div className="text-xs font-extrabold text-stone-300">
                  انتخاب اقلیم و مرحله
                </div>
                <div className="grid gap-2">
                  {STAGES.map((st) => {
                    const locked = !st.isInfiniteMode && st.id > meta.unlockedStage;
                    const cleared = meta.clearedStages.includes(st.id);
                    const isSelected = selectedStage.id === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => onSelectStage(st.id)}
                        className={`flex min-h-[58px] items-center justify-between rounded-xl border p-3 text-right transition-all ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/15'
                            : locked
                            ? 'border-stone-800/80 bg-stone-900/40 opacity-65'
                            : 'border-stone-800 bg-[#151e19] hover:border-stone-600'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-stone-100">
                            {locked && <Lock className="h-3.5 w-3.5 text-stone-500" />}
                            {cleared && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            )}
                            <span>{isEn ? st.nameEn : st.nameFa}</span>
                          </div>
                          <div className="mt-0.5 font-num text-[11px] text-stone-400">
                            پیشنهادی: {st.recommendedPower} · جایزه: {st.rewardCoins} سکه
                          </div>
                        </div>
                        <Target
                          className={`h-4 w-4 ${
                            isSelected ? 'text-amber-400' : 'text-stone-600'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'MISSIONS' && (
            <div className="space-y-3">
              {/* Daily Bonus Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-[#19221c] p-4">
                <div>
                  <div className="text-sm font-extrabold text-amber-300">
                    صندوق پاداش روزانه ({completedMissions}/{DAILY_BONUS_TARGET})
                  </div>
                  <p className="mt-0.5 text-xs text-stone-300">
                    با تکمیل {DAILY_BONUS_TARGET} مأموریت روزانه، {DAILY_BONUS_GEMS} الماس جایزه بگیرید.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={
                    completedMissions < DAILY_BONUS_TARGET ||
                    currentMissions.dailyBonusClaimed
                  }
                  onClick={onClaimDailyBonus}
                  className="min-h-[44px] rounded-xl bg-amber-500 px-4 text-xs font-extrabold text-stone-950 disabled:bg-stone-800 disabled:text-stone-500"
                >
                  {currentMissions.dailyBonusClaimed
                    ? 'دریافت شد'
                    : `دریافت +${DAILY_BONUS_GEMS} الماس`}
                </button>
              </div>

              <div className="grid gap-2.5 md:grid-cols-2">
                {DAILY_MISSION_DEFS.map((m) => {
                  const prog = Math.min(m.target, currentMissions.progress[m.id] ?? 0);
                  const claimed = currentMissions.claimedIds.includes(m.id);
                  const ready = prog >= m.target && !claimed;
                  const pct = Math.round((prog / m.target) * 100);
                  return (
                    <div
                      key={m.id}
                      className="flex flex-col justify-between rounded-xl border border-stone-800 bg-[#151e19] p-3.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs font-bold text-stone-100">
                          <span>{isEn ? m.titleEn : m.titleFa}</span>
                          <span className="font-num text-amber-300">
                            {prog}/{m.target}
                          </span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-800">
                          <div
                            className="h-full rounded-full bg-emerald-400"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="font-num text-stone-400">
                          +{m.rewardCoins} سکه · +{m.rewardGems} الماس
                        </span>
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => onClaimMission(m.id)}
                          className={`min-h-[38px] rounded-lg px-3 font-extrabold ${
                            claimed
                              ? 'bg-stone-800 text-emerald-400'
                              : ready
                              ? 'bg-emerald-500 text-stone-950'
                              : 'bg-stone-800 text-stone-500'
                          }`}
                        >
                          {claimed ? 'تکمیل شد' : ready ? 'دریافت جایزه' : 'در جریان'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'SHOP' && (
            <div className="space-y-4">
              {revealedDrop && (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-400 bg-amber-950/40 p-3.5">
                  <div>
                    <div className="text-xs font-bold text-amber-300">
                      سلاح جدید دریافت شد!
                    </div>
                    <div className="mt-0.5 text-sm font-extrabold text-stone-100">
                      {WEAPON_DEFS[revealedDrop.weaponId].nameFa} (
                      {RARITY_META[revealedDrop.rarity].labelFa})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onDismissReveal}
                    className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-stone-950"
                  >
                    عالی!
                  </button>
                </div>
              )}

              {/* Crates */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="overflow-hidden rounded-2xl border border-stone-700 bg-[#151e19]">
                  <SafeGameImage
                    src={supplyWeaponCrate}
                    alt="صندوق تدارکات"
                    fallbackIcon="CRATE"
                    className="h-36 w-full object-cover"
                  />
                  <div className="p-3.5">
                    <h3 className="text-sm font-extrabold text-stone-100">
                      صندوق تدارکات نظامی
                    </h3>
                    <p className="mt-1 text-xs text-stone-400">
                      دریافت سلاح تصادفی معمولی تا حماسی
                    </p>
                    <button
                      type="button"
                      disabled={meta.coins < 160}
                      onClick={() => onOpenCrate('SUPPLY')}
                      className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 text-xs font-extrabold text-stone-950 disabled:bg-stone-800 disabled:text-stone-500"
                    >
                      <Coins className="h-4 w-4" />
                      <span className="font-num">باز کردن (۱۶۰ سکه)</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-purple-500/40 bg-[#151e19]">
                  <SafeGameImage
                    src={mythicWeaponCrate}
                    alt="صندوق اسطوره‌ای"
                    fallbackIcon="MYTHIC"
                    className="h-36 w-full object-cover"
                  />
                  <div className="p-3.5">
                    <h3 className="text-sm font-extrabold text-purple-300">
                      صندوق اسطوره‌ای الماس
                    </h3>
                    <p className="mt-1 text-xs text-stone-400">
                      شانس بالای سلاح‌های افسانه‌ای و اسطوره‌ای
                    </p>
                    <button
                      type="button"
                      disabled={meta.gems < 18}
                      onClick={() => onOpenCrate('MYTHIC')}
                      className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-cyan-500 text-xs font-extrabold text-stone-950 disabled:bg-stone-800 disabled:text-stone-500"
                    >
                      <Gem className="h-4 w-4" />
                      <span className="font-num">باز کردن (۱۸ الماس)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Direct Weapon Purchase */}
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {Object.values(WEAPON_DEFS).map((def) => {
                  const usesGems = def.shopPriceGems > 0;
                  const canAfford = usesGems
                    ? meta.gems >= def.shopPriceGems
                    : meta.coins >= def.shopPriceCoins;
                  return (
                    <div
                      key={def.id}
                      className="flex flex-col justify-between rounded-xl border border-stone-800 bg-[#151e19] p-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <WeaponVectorIcon
                            weaponId={def.id}
                            className="h-5 w-5"
                            color={def.color}
                          />
                          <span className="text-xs font-extrabold text-stone-100">
                            {isEn ? def.nameEn : def.nameFa}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] text-stone-400">
                          {isEn ? def.roleEn : def.roleFa}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyDirect(def.id)}
                        className="mt-3 flex min-h-[40px] w-full items-center justify-center gap-1 rounded-lg border border-stone-700 bg-stone-800 text-xs font-extrabold text-amber-300 hover:bg-stone-700 disabled:opacity-50"
                      >
                        {usesGems ? (
                          <>
                            <Gem className="h-3.5 w-3.5 text-cyan-300" />
                            <span className="font-num">{def.shopPriceGems} الماس</span>
                          </>
                        ) : (
                          <>
                            <Coins className="h-3.5 w-3.5 text-amber-400" />
                            <span className="font-num">{def.shopPriceCoins} سکه</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'BAG' && (
            <div className="grid gap-4 lg:grid-cols-12">
              {/* Radar Chart & Merge Workshop */}
              <div className="space-y-3 lg:col-span-4">
                <div className="rounded-2xl border border-stone-800 bg-[#151e19] p-3.5">
                  <div className="text-xs font-extrabold text-stone-200">
                    نمودار توازن رزمی تیم
                  </div>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={bagRadarData}>
                        <PolarGrid stroke="#334155" />
                        <PolarAngleAxis
                          dataKey="stat"
                          tick={{ fill: '#cbd5e1', fontSize: 11 }}
                        />
                        <Radar
                          dataKey="value"
                          stroke="#f59e0b"
                          fill="#f59e0b"
                          fillOpacity={0.35}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-2xl border border-purple-500/35 bg-[#171821] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-purple-300">
                      کارگاه ترکیب سلاح‌ها
                    </span>
                    <button
                      type="button"
                      onClick={onToggleMergeMode}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        mergeMode
                          ? 'bg-purple-500 text-stone-950'
                          : 'border border-purple-500/40 text-purple-200'
                      }`}
                    >
                      {mergeMode ? 'لغو انتخاب' : 'ترکیب دستی'}
                    </button>
                  </div>

                  {mergeMode && (
                    <button
                      type="button"
                      disabled={mergeSelection.length !== 2}
                      onClick={onConfirmManualMerge}
                      className="min-h-[42px] w-full rounded-xl bg-purple-500 text-xs font-extrabold text-stone-950 disabled:bg-stone-800 disabled:text-stone-500"
                    >
                      ترکیب ۲ سلاح انتخاب‌شده ({mergeSelection.length}/۲)
                    </button>
                  )}

                  {mergePairs.length > 0 ? (
                    <div className="space-y-1.5">
                      {mergePairs.map(([a, b]) => (
                        <button
                          key={`${a.uid}_${b.uid}`}
                          type="button"
                          onClick={() => onQuickMerge(a.uid, b.uid)}
                          className="flex min-h-[40px] w-full items-center justify-between rounded-xl border border-purple-500/40 bg-purple-950/35 px-3 text-xs font-bold text-purple-200"
                        >
                          <span>
                            ترکیب سریع {WEAPON_DEFS[a.weaponId].nameFa} (
                            {RARITY_META[a.rarity].labelFa})
                          </span>
                          <Sparkles className="h-4 w-4 text-amber-300" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-stone-400">
                      دو سلاح هم‌نام و هم‌رده را برای ارتقای رده ترکیب کنید.
                    </p>
                  )}
                </div>
              </div>

              {/* Inventory Grid */}
              <div className="grid gap-2.5 sm:grid-cols-2 lg:col-span-8">
                {sortedInventory.map((w) => {
                  const def = WEAPON_DEFS[w.weaponId];
                  const rMeta = RARITY_META[w.rarity];
                  const stats = computeWeaponStats(w.weaponId, w.rarity, w.level);
                  const upgradeCost =
                    55 + w.level * 35 + RARITY_ORDER.indexOf(w.rarity) * 40;
                  const canUpgrade = w.level < 25 && meta.coins >= upgradeCost;
                  const isMergePicked = mergeSelection.includes(w.uid);
                  const nextRar = getNextRarity(w.rarity);

                  return (
                    <div
                      key={w.uid}
                      onClick={() => {
                        if (mergeMode) onSelectForMerge(w.uid);
                      }}
                      className={`rounded-xl border p-3 transition-all ${
                        isMergePicked
                          ? 'border-purple-400 bg-purple-950/40'
                          : w.isPrimary
                          ? 'border-amber-400 bg-amber-950/20'
                          : `${rMeta.borderClass} bg-[#151e19]`
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <WeaponVectorIcon
                            weaponId={w.weaponId}
                            className="h-5 w-5"
                            color={def.color}
                          />
                          <div>
                            <div className="text-xs font-extrabold text-stone-100">
                              {isEn ? def.nameEn : def.nameFa}
                            </div>
                            <div className="text-[10px] font-bold" style={{ color: rMeta.color }}>
                              {rMeta.labelFa} · سطح {w.level}
                              {nextRar ? '' : ' (نهایی)'}
                            </div>
                          </div>
                        </div>
                        <span className="font-num text-xs font-extrabold text-emerald-300">
                          {stats.powerScore}
                        </span>
                      </div>

                      <div className="mt-2 grid grid-cols-3 gap-1 text-center font-num text-[10px] text-stone-300">
                        <div className="rounded bg-stone-900/70 py-1">آسیب {stats.damage}</div>
                        <div className="rounded bg-stone-900/70 py-1">نفوذ {stats.pierce}</div>
                        <div className="rounded bg-stone-900/70 py-1">تعداد {stats.count}</div>
                      </div>

                      {!mergeMode && (
                        <div className="mt-2.5 flex gap-1.5">
                          <button
                            type="button"
                            disabled={!canUpgrade}
                            onClick={() => onUpgradeItem(w.uid)}
                            className="flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-lg bg-amber-500 px-2 text-[11px] font-extrabold text-stone-950 disabled:bg-stone-800 disabled:text-stone-500"
                          >
                            <Wrench className="h-3.5 w-3.5" />
                            <span className="font-num">{upgradeCost}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleEquip(w.uid)}
                            className={`min-h-[38px] rounded-lg border px-2.5 text-[11px] font-bold ${
                              w.equipped
                                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                                : 'border-stone-700 bg-stone-800 text-stone-300'
                            }`}
                          >
                            {w.equipped ? 'نصب‌شده' : 'نصب'}
                          </button>

                          {!def.isAutoOrbit && (
                            <button
                              type="button"
                              onClick={() => onSetPrimaryWeapon(w.uid)}
                              className={`min-h-[38px] rounded-lg border px-2.5 text-[11px] font-bold ${
                                w.isPrimary
                                  ? 'border-amber-400 bg-amber-500 text-stone-950'
                                  : 'border-stone-700 bg-stone-800 text-amber-300'
                              }`}
                            >
                              {w.isPrimary ? 'اصلی' : 'انتخاب اصلی'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'MEDALS' && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = unlockedAchievementIds.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 ${
                      unlocked
                        ? 'border-amber-500/45 bg-amber-950/20'
                        : 'border-stone-800 bg-[#151e19] opacity-65'
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                        unlocked
                          ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                          : 'border-stone-700 bg-stone-900 text-stone-500'
                      }`}
                    >
                      <AchievementBadgeIcon kind={ach.icon} className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-stone-100">
                          {isEn ? ach.titleEn : ach.titleFa}
                        </span>
                        <span className="text-[10px] font-bold text-amber-300">
                          {unlocked ? 'باز شده' : 'قفل'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-stone-400">
                        {isEn ? ach.descEn : ach.descFa}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Bottom 5-Tab Thumb Navigation Bar */}
      <nav className="shrink-0 border-t border-stone-800 bg-[#141c18]/98 px-2 py-1.5">
        <div className="mx-auto grid max-w-2xl grid-cols-5 gap-1">
          {(
            [
              { id: 'BATTLE', label: tr.tabBattle, Icon: Swords },
              { id: 'MISSIONS', label: tr.tabMissions, Icon: Shield },
              { id: 'SHOP', label: tr.tabShop, Icon: ShoppingBag },
              { id: 'BAG', label: tr.tabBag, Icon: Backpack },
              { id: 'MEDALS', label: tr.tabMedals, Icon: Award },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSetActiveTab(id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-bold transition-colors ${
                  active
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
