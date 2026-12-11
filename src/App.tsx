import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Trophy } from 'lucide-react';
import { BookReaderModal } from './components/BookReaderModal';
import { InGameHud } from './components/InGameHud';
import { LeaderboardModal } from './components/LeaderboardModal';
import { MenuModal } from './components/MenuModal';
import { MobileHubTabs, type LobbyTab, type RadarDatum } from './components/MobileHubTabs';
import {
  auth,
  consumeAuthRedirectResult,
  GoogleAuthFailure,
  isAndroidWebViewRuntime,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import { loadUnlockedAchievements } from './game/achievements';
import { gameAudio } from './game/audio';
import { SwordsmanGameEngine } from './game/engine';
import { downloadGDevelop5Json, downloadGDevelop5Zip } from './game/gdevelopExport';
import { downloadGodot4Zip } from './game/godotExport';
import { type AppLanguage, TRANSLATIONS } from './game/i18n';
import {
  fetchPlayerLeaderboardEntry,
  type LeaderboardEntry,
  type LeaderboardSortMode,
  submitBestScoreToLeaderboard,
  subscribeGlobalLeaderboard,
  updateLeaderboardProfileOnly,
} from './game/leaderboard';
import {
  applyRunProgressToMissions,
  DAILY_BONUS_GEMS,
  DAILY_BONUS_TARGET,
  DAILY_MISSION_DEFS,
  type DailyMissionState,
  ensureCurrentDayMissions,
  getCompletedMissionsCount,
  loadDailyMissionState,
  recordForgeMissionAction,
  saveDailyMissionState,
} from './game/missions';
import {
  type AvatarId,
  getAvatarOption,
  type JoystickMode,
  loadPlayerProfile,
  type PlayerProfileSettings,
  sanitizePlayerName,
  savePlayerProfile,
} from './game/profile';
import {
  buyDirectWeapon,
  type CrateKind,
  findMergePairs,
  getEquippedWeapons,
  getTotalTeamPower,
  loadMetaState,
  mergeWeapons,
  openWeaponCrate,
  type PlayerMetaState,
  saveMetaState,
  setPrimaryWeapon,
  toggleEquipWeapon,
  upgradeOwnedWeapon,
} from './game/progression';
import { getStageById, STAGES } from './game/stages';
import {
  EnemyKind,
  GamePhase,
  type GunUpgradeFocus,
  type HudSnapshot,
  type StageRunRewardSummary,
} from './game/types';
import {
  computeWeaponStats,
  type OwnedWeapon,
  RARITY_ORDER,
  WeaponId,
} from './game/weapons';

const INITIAL_HUD: HudSnapshot = {
  phase: GamePhase.TITLE,
  stageId: 1,
  stageNameFa: STAGES[0].nameFa,
  stageNameEn: STAGES[0].nameEn,
  isInfiniteMode: false,
  infiniteLoop: 0,
  hp: 110,
  maxHp: 110,
  score: 0,
  bestScore: 0,
  kills: 0,
  killsByKind: {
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
  },
  eliteAndBossKills: 0,
  wave: 1,
  elapsedSeconds: 0,
  stageDurationSeconds: STAGES[0].durationSeconds,
  ammoInMag: 22,
  magazineSize: 22,
  reloading: false,
  reloadProgress: 1,
  fireRateLevel: 1,
  penetrationLevel: 1,
  bulletPierceCount: 1,
  shotsPerSecond: 4.5,
  nextUpgradeScore: 100,
  preferredUpgrade: 'AUTO',
  dashCooldownRatio: 1,
  dashReady: true,
  comboCount: 0,
  overdriveRatio: 0,
  overdriveActive: false,
  biomeId: 'MEADOW',
  biomeNameFa: 'دشت خزه‌پوش',
  weather: 'CLEAR',
  activeEvent: null,
  inBunker: false,
  bossActive: false,
  bossNameFa: STAGES[0].bossNameFa,
  bossHp: 0,
  bossMaxHp: STAGES[0].bossHp,
  draftOffers: [],
  weaponSlots: [],
  activePrimaryWeaponIndex: 0,
  coinsEarned: 0,
  gemsEarned: 0,
  treasuresFound: 0,
  pouchesCollected: 0,
  unlockedAchievementIds: [],
  sessionUnlockedAchievementIds: [],
  bannerTextFa: null,
  joystickOrigin: null,
  joystickCurrent: null,
};

export function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SwordsmanGameEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [meta, setMeta] = useState<PlayerMetaState>(() => loadMetaState());
  const [profile, setProfile] = useState<PlayerProfileSettings>(() => loadPlayerProfile());
  const [missions, setMissions] = useState<DailyMissionState>(() => loadDailyMissionState());
  const [nameInput, setNameInput] = useState<string>(() => loadPlayerProfile().playerName);

  const [activeTab, setActiveTab] = useState<LobbyTab>('BATTLE');
  const [menuOpen, setMenuOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [revealedDrop, setRevealedDrop] = useState<OwnedWeapon | null>(null);
  const [mergeMode, setMergeMode] = useState(false);
  const [mergeSelection, setMergeSelection] = useState<string[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [godotExportBusy, setGodotExportBusy] = useState(false);

  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authBusy, setAuthBusy] = useState(false);
  const [scoreSyncStatus, setScoreSyncStatus] = useState<'IDLE' | 'SAVING' | 'SAVED' | 'ERROR'>('IDLE');
  const [myLeaderboardEntry, setMyLeaderboardEntry] = useState<LeaderboardEntry | null>(null);
  const [leaderboardMode, setLeaderboardMode] = useState<LeaderboardSortMode>('INFINITE');
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);

  const tr = TRANSLATIONS[profile.language];
  const isAndroidWebView = useMemo(() => isAndroidWebViewRuntime(), []);
  const isTouchDevice = useMemo(
    () => typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0),
    []
  );

  const equippedWeapons = useMemo(() => getEquippedWeapons(meta), [meta]);
  const teamPower = useMemo(() => getTotalTeamPower(meta), [meta]);
  const selectedStage = useMemo(() => getStageById(meta.selectedStageId), [meta.selectedStageId]);
  const nextStageBenchmark = useMemo(() => selectedStage.recommendedPower, [selectedStage]);
  const mergePairs = useMemo(() => findMergePairs(meta.inventory), [meta.inventory]);
  const unlockedAchievementIds = useMemo(
    () => (hud.unlockedAchievementIds.length > 0 ? hud.unlockedAchievementIds : loadUnlockedAchievements()),
    [hud.unlockedAchievementIds]
  );

  const sortedInventory = useMemo(() => {
    return [...meta.inventory].sort((a, b) => {
      if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
      if (a.equipped !== b.equipped) return a.equipped ? -1 : 1;
      const ra = RARITY_ORDER.indexOf(a.rarity);
      const rb = RARITY_ORDER.indexOf(b.rarity);
      if (ra !== rb) return rb - ra;
      return b.level - a.level;
    });
  }, [meta.inventory]);

  const avatarOption = useMemo(() => getAvatarOption(profile.avatarId), [profile.avatarId]);
  const resolvedPlayerName = useMemo(
    () => sanitizePlayerName(profile.playerName, user?.displayName || tr.defaultHeroName),
    [profile.playerName, user?.displayName, tr.defaultHeroName]
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 3200);
  };

  useEffect(() => {
    gameAudio.setMuted(profile.muted);
    gameAudio.setVolume(profile.volume);
  }, [profile.muted, profile.volume]);

  useEffect(() => {
    saveMetaState(meta);
  }, [meta]);

  useEffect(() => {
    savePlayerProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveDailyMissionState(missions);
  }, [missions]);

  // Google Auth State & Redirect Completion
  useEffect(() => {
    void consumeAuthRedirectResult().catch(() => {});
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const entry = await fetchPlayerLeaderboardEntry(nextUser.uid);
          setMyLeaderboardEntry(entry);
        } catch {
          // ignore initial fetch error until explicit submit/view
        }
      } else {
        setMyLeaderboardEntry(null);
      }
    });
    return unsub;
  }, []);

  // Leaderboard Live Subscription when Modal is open
  useEffect(() => {
    if (!leaderboardOpen) return;
    setLeaderboardLoading(true);
    setLeaderboardError(null);
    const unsub = subscribeGlobalLeaderboard(
      leaderboardMode,
      (entries) => {
        setLeaderboardEntries(entries);
        setLeaderboardLoading(false);
      },
      () => {
        setLeaderboardError(tr.errorLeaderboard);
        setLeaderboardLoading(false);
      }
    );
    return unsub;
  }, [leaderboardOpen, leaderboardMode, tr.errorLeaderboard]);

  const handleRunCompleteRef = useRef<(summary: StageRunRewardSummary) => void>(() => {});
  handleRunCompleteRef.current = async (summary: StageRunRewardSummary) => {
    setMeta((prev) => {
      const cleared =
        summary.victory && !summary.isInfiniteMode && !prev.clearedStages.includes(summary.stageId)
          ? [...prev.clearedStages, summary.stageId]
          : prev.clearedStages;
      const nextUnlocked =
        summary.victory && !summary.isInfiniteMode
          ? Math.min(6, Math.max(prev.unlockedStage, summary.stageId + 1))
          : prev.unlockedStage;

      const updated: PlayerMetaState = {
        ...prev,
        coins: prev.coins + summary.coinsEarned,
        gems: prev.gems + summary.gemsEarned,
        clearedStages: cleared,
        unlockedStage: nextUnlocked,
        bestScore: Math.max(prev.bestScore, summary.score),
        bestInfiniteScore: summary.isInfiniteMode
          ? Math.max(prev.bestInfiniteScore, summary.score)
          : prev.bestInfiniteScore,
        highestInfiniteStage: summary.isInfiniteMode
          ? Math.max(prev.highestInfiniteStage, summary.infiniteLoop)
          : prev.highestInfiniteStage,
        totalKills: prev.totalKills + summary.kills,
      };

      if (auth.currentUser) {
        setScoreSyncStatus('SAVING');
        void submitBestScoreToLeaderboard({
          displayName: resolvedPlayerName,
          avatarId: profile.avatarId,
          bestScore: updated.bestScore,
          bestInfiniteScore: updated.bestInfiniteScore,
          highestInfiniteStage: updated.highestInfiniteStage,
          bestWave: summary.wave,
          totalKills: updated.totalKills,
          teamPower: getTotalTeamPower(updated),
        })
          .then((entry) => {
            if (entry) setMyLeaderboardEntry(entry);
            setScoreSyncStatus('SAVED');
          })
          .catch(() => {
            setScoreSyncStatus('ERROR');
          });
      }
      return updated;
    });

    setMissions((prev) => applyRunProgressToMissions(prev, summary));
  };

  // Mount Canvas Engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new SwordsmanGameEngine(
      canvas,
      (snapshot) => setHud(snapshot),
      (summary) => handleRunCompleteRef.current(summary)
    );
    engineRef.current = engine;
    engine.syncMetaContext(meta.selectedStageId, equippedWeapons, meta.clearedStages);
    engine.setTouchSettings(profile.joystickMode, profile.hapticsEnabled);
    engine.start();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.syncMetaContext(meta.selectedStageId, equippedWeapons, meta.clearedStages);
  }, [meta.selectedStageId, equippedWeapons, meta.clearedStages]);

  useEffect(() => {
    engineRef.current?.setTouchSettings(profile.joystickMode, profile.hapticsEnabled);
  }, [profile.joystickMode, profile.hapticsEnabled]);

  const handleGoogleSignIn = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      const signedUser = await signInWithGoogle();
      setUser(signedUser);
      const synced = await submitBestScoreToLeaderboard({
        displayName: resolvedPlayerName,
        avatarId: profile.avatarId,
        bestScore: meta.bestScore,
        bestInfiniteScore: meta.bestInfiniteScore,
        highestInfiniteStage: meta.highestInfiniteStage,
        bestWave: hud.wave,
        totalKills: meta.totalKills,
        teamPower,
      });
      if (synced) setMyLeaderboardEntry(synced);
    } catch (err) {
      if (err instanceof GoogleAuthFailure) {
        switch (err.reason) {
          case 'CANCELLED':
            showToast(tr.authCancelledToast);
            break;
          case 'WEBVIEW_BLOCKED':
            showToast(tr.authWebViewToast);
            break;
          case 'UNAUTHORIZED_DOMAIN':
            showToast(tr.authDomainToast);
            break;
          case 'NETWORK':
            showToast(tr.authNetworkToast);
            break;
          case 'NATIVE_CONFIG':
            showToast(tr.authNativeConfigToast);
            break;
          default:
            showToast(tr.authNetworkToast);
        }
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOutUser();
      setUser(null);
      setMyLeaderboardEntry(null);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleStartStage = () => {
    setMenuOpen(false);
    setLeaderboardOpen(false);
    setBookOpen(false);
    engineRef.current?.startStageGame(meta.selectedStageId, equippedWeapons);
  };

  const handleSelectStage = (stageId: number) => {
    const st = getStageById(stageId);
    if (!st.isInfiniteMode && st.id > meta.unlockedStage) {
      showToast(tr.unlockPreviousToast);
      return;
    }
    setMeta((prev) => ({ ...prev, selectedStageId: stageId }));
  };

  const bagRadarData: RadarDatum[] = useMemo(() => {
    const totalPower = Math.max(100, teamPower);
    const dmgAvg =
      equippedWeapons.reduce(
        (acc, w) => acc + computeWeaponStats(w.weaponId, w.rarity, w.level).damage,
        0
      ) / Math.max(1, equippedWeapons.length);
    return [
      { stat: 'قدرت آتش', value: Math.min(100, Math.round(dmgAvg * 1.4)), fullMark: 100 },
      { stat: 'سرعت', value: Math.min(100, 45 + equippedWeapons.length * 14), fullMark: 100 },
      { stat: 'نفوذ', value: Math.min(100, 35 + hud.bulletPierceCount * 16), fullMark: 100 },
      { stat: 'دوام', value: Math.min(100, Math.round(totalPower / 10)), fullMark: 100 },
      { stat: 'کنترل', value: Math.min(100, 40 + equippedWeapons.length * 12), fullMark: 100 },
    ];
  }, [teamPower, equippedWeapons, hud.bulletPierceCount]);

  const currentMissions = ensureCurrentDayMissions(missions);
  const completedMissions = getCompletedMissionsCount(currentMissions);

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#121814] text-stone-100">
      <canvas ref={canvasRef} className="block h-full w-full touch-none" />

      {toastMsg && (
        <div
          dir={tr.dir}
          className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-xl border border-amber-400/50 bg-[#17211c]/95 px-4 py-2 text-xs font-extrabold text-amber-200 shadow-xl backdrop-blur-md"
        >
          {toastMsg}
        </div>
      )}

      {/* Lobby View when in TITLE */}
      {hud.phase === GamePhase.TITLE && (
        <>
          <MobileHubTabs
            activeTab={activeTab}
            lang={profile.language}
            meta={meta}
            selectedStage={selectedStage}
            nextStageBenchmark={nextStageBenchmark}
            equippedWeapons={equippedWeapons}
            sortedInventory={sortedInventory}
            teamPower={teamPower}
            avatarImage={avatarOption.image}
            resolvedPlayerName={resolvedPlayerName}
            currentMissions={currentMissions}
            completedMissions={completedMissions}
            revealedDrop={revealedDrop}
            mergeMode={mergeMode}
            mergeSelection={mergeSelection}
            mergePairs={mergePairs}
            bagRadarData={bagRadarData}
            unlockedAchievementIds={unlockedAchievementIds}
            onSetActiveTab={setActiveTab}
            onOpenMenu={() => setMenuOpen(true)}
            onSelectStage={handleSelectStage}
            onStartStage={handleStartStage}
            onSetPrimaryWeapon={(uid) => {
              setMeta((prev) => setPrimaryWeapon(prev, uid));
              showToast(tr.primarySetToast);
            }}
            onClaimDailyBonus={() => {
              if (completedMissions < DAILY_BONUS_TARGET || currentMissions.dailyBonusClaimed) {
                return;
              }
              setMissions((prev) => ({ ...prev, dailyBonusClaimed: true }));
              setMeta((prev) => ({ ...prev, gems: prev.gems + DAILY_BONUS_GEMS }));
              gameAudio.playTreasureFound();
            }}
            onClaimMission={(missionId) => {
              const def = DAILY_MISSION_DEFS.find((d) => d.id === missionId);
              if (!def || currentMissions.claimedIds.includes(missionId)) return;
              if ((currentMissions.progress[missionId] ?? 0) < def.target) return;
              setMissions((prev) => ({
                ...prev,
                claimedIds: [...prev.claimedIds, missionId],
              }));
              setMeta((prev) => ({
                ...prev,
                coins: prev.coins + def.rewardCoins,
                gems: prev.gems + def.rewardGems,
              }));
              gameAudio.playShopForge();
            }}
            onDismissReveal={() => setRevealedDrop(null)}
            onOpenCrate={(kind: CrateKind) => {
              const res = openWeaponCrate(meta, kind);
              if (!res) return;
              setMeta(res.next);
              setRevealedDrop(res.dropped);
              gameAudio.playTreasureFound();
            }}
            onBuyDirect={(weaponId: WeaponId) => {
              const res = buyDirectWeapon(meta, weaponId);
              if (!res) return;
              setMeta(res.next);
              setRevealedDrop(res.dropped);
              gameAudio.playShopForge();
            }}
            onUpgradeItem={(uid) => {
              const next = upgradeOwnedWeapon(meta, uid);
              if (!next) return;
              setMeta(next);
              setMissions((prev) => recordForgeMissionAction(prev));
              gameAudio.playShopForge();
            }}
            onToggleEquip={(uid) => {
              setMeta((prev) => toggleEquipWeapon(prev, uid));
            }}
            onQuickMerge={(uidA, uidB) => {
              const res = mergeWeapons(meta, uidA, uidB);
              if (!res) return;
              setMeta(res.next);
              setMissions((prev) => recordForgeMissionAction(prev));
              gameAudio.playTreasureFound();
            }}
            onToggleMergeMode={() => {
              setMergeMode((m) => !m);
              setMergeSelection([]);
            }}
            onSelectForMerge={(uid) => {
              setMergeSelection((prev) =>
                prev.includes(uid)
                  ? prev.filter((id) => id !== uid)
                  : prev.length >= 2
                  ? [prev[1], uid]
                  : [...prev, uid]
              );
            }}
            onConfirmManualMerge={() => {
              if (mergeSelection.length !== 2) return;
              const res = mergeWeapons(meta, mergeSelection[0], mergeSelection[1]);
              if (!res) {
                showToast('دو سلاح باید هم‌نام و هم‌رده باشند.');
                return;
              }
              setMeta(res.next);
              setMissions((prev) => recordForgeMissionAction(prev));
              setMergeSelection([]);
              setMergeMode(false);
              gameAudio.playTreasureFound();
            }}
          />

          {/* Floating Leaderboard Quick Button */}
          <button
            type="button"
            onClick={() => setLeaderboardOpen(true)}
            aria-label={tr.leaderboardBtn}
            className="fixed bottom-20 left-4 z-20 flex h-12 items-center gap-1.5 rounded-full border border-amber-400/50 bg-[#17211c]/95 px-3.5 text-xs font-extrabold text-amber-300 shadow-xl backdrop-blur-md hover:bg-stone-800"
          >
            <Trophy className="h-4 w-4" />
            <span>{tr.leaderboardBtn}</span>
          </button>
        </>
      )}

      {/* Active Gameplay HUD */}
      <InGameHud
        hud={hud}
        lang={profile.language}
        isTouchDevice={isTouchDevice}
        muted={profile.muted}
        joystickMode={profile.joystickMode}
        isSignedIn={Boolean(user)}
        authBusy={authBusy}
        scoreSyncStatus={scoreSyncStatus}
        onTogglePause={() => engineRef.current?.togglePause()}
        onSelectWeaponIndex={(idx) => engineRef.current?.setPrimaryWeaponIndex(idx)}
        onCyclePrimaryWeapon={() => engineRef.current?.cyclePrimaryWeapon()}
        onDash={() => engineRef.current?.triggerDash()}
        onReload={() => engineRef.current?.triggerReload()}
        onToggleMute={() =>
          setProfile((prev) => ({ ...prev, muted: !prev.muted }))
        }
        onChangeJoystickMode={(jm) =>
          setProfile((prev) => ({ ...prev, joystickMode: jm }))
        }
        onToggleUpgradeFocus={(f: GunUpgradeFocus) =>
          engineRef.current?.setPreferredUpgrade(f)
        }
        onChooseDraft={(offerId) => engineRef.current?.chooseDraftOffer(offerId)}
        onStartStage={handleStartStage}
        onReturnTitle={() => engineRef.current?.returnToTitle()}
        onGoogleSignIn={handleGoogleSignIn}
        onOpenLeaderboard={() => setLeaderboardOpen(true)}
      />

      {/* Profile, Settings & Engine Exports Modal */}
      {menuOpen && (
        <MenuModal
          profile={profile}
          nameInput={nameInput}
          resolvedPlayerName={resolvedPlayerName}
          user={user}
          authBusy={authBusy}
          isAndroidWebView={isAndroidWebView}
          godotExportBusy={godotExportBusy}
          onClose={() => setMenuOpen(false)}
          onNameInputChange={setNameInput}
          onSaveProfileName={() => {
            const clean = sanitizePlayerName(nameInput, tr.defaultHeroName);
            setNameInput(clean);
            setProfile((prev) => ({ ...prev, playerName: clean }));
            if (auth.currentUser) {
              void updateLeaderboardProfileOnly(clean, profile.avatarId).catch(() => {});
            }
            showToast(tr.profileSavedToast);
          }}
          onSelectAvatar={(id: AvatarId) => {
            setProfile((prev) => ({ ...prev, avatarId: id }));
            if (auth.currentUser) {
              void updateLeaderboardProfileOnly(resolvedPlayerName, id).catch(() => {});
            }
          }}
          onLanguageChange={(l: AppLanguage) =>
            setProfile((prev) => ({ ...prev, language: l }))
          }
          onToggleMute={() =>
            setProfile((prev) => ({ ...prev, muted: !prev.muted }))
          }
          onVolumeChange={(v) =>
            setProfile((prev) => ({ ...prev, volume: v }))
          }
          onJoystickModeChange={(jm: JoystickMode) =>
            setProfile((prev) => ({ ...prev, joystickMode: jm }))
          }
          onHapticsToggle={() =>
            setProfile((prev) => ({
              ...prev,
              hapticsEnabled: !prev.hapticsEnabled,
            }))
          }
          onGoogleSignIn={handleGoogleSignIn}
          onGoogleSignOut={handleGoogleSignOut}
          onDownloadGDevelopZip={() => {
            downloadGDevelop5Zip();
            showToast(tr.gdevelopExportSuccess);
          }}
          onDownloadGDevelopJson={() => {
            downloadGDevelop5Json();
            showToast(tr.gdevelopExportSuccess);
          }}
          onDownloadGodotZip={async () => {
            setGodotExportBusy(true);
            try {
              await downloadGodot4Zip();
              showToast(tr.godotExportSuccess);
            } finally {
              setGodotExportBusy(false);
            }
          }}
          onOpenBook={() => {
            setMenuOpen(false);
            setBookOpen(true);
          }}
        />
      )}

      {/* Global Leaderboard Modal */}
      {leaderboardOpen && (
        <LeaderboardModal
          lang={profile.language}
          user={user}
          authBusy={authBusy}
          isAndroidWebView={isAndroidWebView}
          resolvedPlayerName={resolvedPlayerName}
          avatarImage={avatarOption.image}
          bestLocalScore={meta.bestScore}
          myLeaderboardEntry={myLeaderboardEntry}
          leaderboardMode={leaderboardMode}
          leaderboardEntries={leaderboardEntries}
          leaderboardLoading={leaderboardLoading}
          leaderboardError={leaderboardError}
          onClose={() => setLeaderboardOpen(false)}
          onChangeMode={setLeaderboardMode}
          onGoogleSignIn={handleGoogleSignIn}
          onGoogleSignOut={handleGoogleSignOut}
        />
      )}

      {/* 15-Chapter Scenario & GDevelop 5 Book Reader */}
      <BookReaderModal open={bookOpen} onClose={() => setBookOpen(false)} />
    </div>
  );
}

export default App;
