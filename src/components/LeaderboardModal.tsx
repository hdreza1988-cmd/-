import type { User } from 'firebase/auth';
import { Crown, Loader2, LogIn, LogOut, Trophy, X } from 'lucide-react';
import { type AppLanguage, TRANSLATIONS } from '../game/i18n';
import type { LeaderboardEntry, LeaderboardSortMode } from '../game/leaderboard';
import { getAvatarOption } from '../game/profile';
import { SafeGameImage } from './GameIcons';

interface LeaderboardModalProps {
  lang: AppLanguage;
  user: User | null;
  authBusy: boolean;
  isAndroidWebView: boolean;
  resolvedPlayerName: string;
  avatarImage: string;
  bestLocalScore: number;
  myLeaderboardEntry: LeaderboardEntry | null;
  leaderboardMode: LeaderboardSortMode;
  leaderboardEntries: LeaderboardEntry[];
  leaderboardLoading: boolean;
  leaderboardError: string | null;
  onClose: () => void;
  onChangeMode: (mode: LeaderboardSortMode) => void;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
}

export function LeaderboardModal({
  lang,
  user,
  authBusy,
  isAndroidWebView,
  resolvedPlayerName,
  avatarImage,
  bestLocalScore,
  myLeaderboardEntry,
  leaderboardMode,
  leaderboardEntries,
  leaderboardLoading,
  leaderboardError,
  onClose,
  onChangeMode,
  onGoogleSignIn,
  onGoogleSignOut,
}: LeaderboardModalProps) {
  const tr = TRANSLATIONS[lang];

  return (
    <div
      role="dialog"
      aria-modal="true"
      dir={tr.dir}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#090d0a]/85 p-3 backdrop-blur-sm sm:p-5"
    >
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-stone-700 bg-[#151d18] shadow-2xl">
        <header className="flex shrink-0 items-center justify-between border-b border-stone-800 px-4 py-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-extrabold text-stone-100">
              {tr.leaderboardTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* My Profile & Auth Strip */}
        <div className="shrink-0 border-b border-stone-800 bg-stone-900/60 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <SafeGameImage
                src={avatarImage}
                alt={resolvedPlayerName}
                className="h-11 w-11 rounded-xl border border-amber-500/50 object-cover"
              />
              <div>
                <div className="text-sm font-extrabold text-stone-100">
                  {resolvedPlayerName}
                </div>
                <div className="font-num text-xs text-amber-300">
                  {leaderboardMode === 'INFINITE'
                    ? `بی‌نهایت: ${myLeaderboardEntry?.bestInfiniteScore ?? 0}`
                    : `بهترین امتیاز: ${Math.max(bestLocalScore, myLeaderboardEntry?.bestScore ?? 0)}`}
                </div>
              </div>
            </div>

            {user ? (
              <button
                type="button"
                disabled={authBusy}
                onClick={onGoogleSignOut}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3 text-xs font-bold text-rose-200 hover:bg-rose-900/50"
              >
                <LogOut className="h-4 w-4" />
                <span>خروج</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={onGoogleSignIn}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 text-xs font-extrabold text-stone-950 hover:bg-amber-400 disabled:opacity-50"
              >
                <LogIn className="h-4 w-4" />
                <span>{tr.googleLoginBtn}</span>
              </button>
            )}
          </div>

          {!user && isAndroidWebView && (
            <p className="mt-2 rounded-lg border border-amber-500/35 bg-amber-950/40 px-2.5 py-1.5 text-[11px] text-amber-200">
              {tr.authWebViewToast}
            </p>
          )}
        </div>

        {/* Sort Mode Switch */}
        <div className="grid shrink-0 grid-cols-2 gap-2 border-b border-stone-800 px-4 py-2.5">
          <button
            type="button"
            onClick={() => onChangeMode('INFINITE')}
            className={`min-h-[40px] rounded-xl border text-xs font-extrabold transition-colors ${
              leaderboardMode === 'INFINITE'
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-stone-700 bg-stone-800/70 text-stone-400'
            }`}
          >
            عرصه بی‌نهایت (جهانی)
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('OVERALL')}
            className={`min-h-[40px] rounded-xl border text-xs font-extrabold transition-colors ${
              leaderboardMode === 'OVERALL'
                ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                : 'border-stone-700 bg-stone-800/70 text-stone-400'
            }`}
          >
            امتیاز کل داستانی
          </button>
        </div>

        {/* Leaderboard List */}
        <div className="scroll-touch flex-1 overflow-y-auto px-4 py-3">
          {leaderboardLoading ? (
            <div className="flex items-center justify-center py-12 text-stone-400">
              <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
            </div>
          ) : leaderboardError ? (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-4 text-center text-xs text-rose-200">
              {leaderboardError}
            </div>
          ) : leaderboardEntries.length === 0 ? (
            <div className="py-12 text-center text-xs text-stone-400">
              هنوز رکوردی در این بخش ثبت نشده است.
            </div>
          ) : (
            <div className="space-y-2">
              {leaderboardEntries.map((entry, idx) => {
                const rank = idx + 1;
                const isMe = user?.uid === entry.uid;
                const av = getAvatarOption(entry.avatarId);
                const mainScore =
                  leaderboardMode === 'INFINITE'
                    ? entry.bestInfiniteScore
                    : entry.bestScore;
                return (
                  <div
                    key={entry.uid}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 ${
                      isMe
                        ? 'border-amber-400/70 bg-amber-500/15'
                        : 'border-stone-800 bg-stone-900/70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`font-num flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          rank === 1
                            ? 'bg-amber-400 text-stone-950'
                            : rank === 2
                            ? 'bg-slate-300 text-stone-950'
                            : rank === 3
                            ? 'bg-amber-700 text-stone-100'
                            : 'bg-stone-800 text-stone-400'
                        }`}
                      >
                        {rank === 1 ? <Crown className="h-4 w-4" /> : rank}
                      </div>
                      <SafeGameImage
                        src={av.image}
                        alt={entry.displayName}
                        className="h-9 w-9 rounded-lg object-cover"
                      />
                      <div>
                        <div className="text-xs font-extrabold text-stone-100">
                          {entry.displayName}
                        </div>
                        <div className="font-num text-[11px] text-stone-400">
                          موج {entry.bestWave} · قدرت {entry.teamPower}
                        </div>
                      </div>
                    </div>

                    <div className="text-left">
                      <div className="font-num text-sm font-extrabold text-amber-300">
                        {mainScore.toLocaleString()}
                      </div>
                      <div className="font-num text-[10px] text-stone-400">
                        {entry.totalKills} شکار
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
