import type { User } from 'firebase/auth';
import {
  BookOpen,
  Download,
  FileCode2,
  Gamepad2,
  Loader2,
  LogIn,
  LogOut,
  Save,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { type AppLanguage, TRANSLATIONS } from '../game/i18n';
import {
  AVATAR_OPTIONS,
  type AvatarId,
  type JoystickMode,
  type PlayerProfileSettings,
} from '../game/profile';
import { SafeGameImage } from './GameIcons';

interface MenuModalProps {
  profile: PlayerProfileSettings;
  nameInput: string;
  resolvedPlayerName: string;
  user: User | null;
  authBusy: boolean;
  isAndroidWebView: boolean;
  godotExportBusy: boolean;
  onClose: () => void;
  onNameInputChange: (val: string) => void;
  onSaveProfileName: () => void;
  onSelectAvatar: (id: AvatarId) => void;
  onLanguageChange: (lang: AppLanguage) => void;
  onToggleMute: () => void;
  onVolumeChange: (val: number) => void;
  onJoystickModeChange: (mode: JoystickMode) => void;
  onHapticsToggle: () => void;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onDownloadGDevelopZip: () => void;
  onDownloadGDevelopJson: () => void;
  onDownloadGodotZip: () => void;
  onOpenBook?: () => void;
}

export function MenuModal({
  profile,
  nameInput,
  resolvedPlayerName,
  user,
  authBusy,
  isAndroidWebView,
  godotExportBusy,
  onClose,
  onNameInputChange,
  onSaveProfileName,
  onSelectAvatar,
  onLanguageChange,
  onToggleMute,
  onVolumeChange,
  onJoystickModeChange,
  onHapticsToggle,
  onGoogleSignIn,
  onGoogleSignOut,
  onDownloadGDevelopZip,
  onDownloadGDevelopJson,
  onDownloadGodotZip,
  onOpenBook,
}: MenuModalProps) {
  const tr = TRANSLATIONS[profile.language];

  return (
    <div
      role="dialog"
      aria-modal="true"
      dir={tr.dir}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#090d0a]/85 p-3 backdrop-blur-sm sm:p-5"
    >
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-stone-700 bg-[#151d18] shadow-2xl">
        <header className="flex shrink-0 items-center justify-between border-b border-stone-800 px-4 py-3">
          <h2 className="text-base font-extrabold text-amber-400">
            {tr.profileSection}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="scroll-touch flex-1 space-y-5 overflow-y-auto p-4">
          {/* Google Account */}
          <section className="rounded-xl border border-stone-800 bg-stone-900/60 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-stone-400">حساب کاربری گوگل</div>
                <div className="mt-0.5 text-sm font-extrabold text-stone-100">
                  {user ? user.email || resolvedPlayerName : 'مهمان (ذخیره محلی)'}
                </div>
              </div>
              {user ? (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onGoogleSignOut}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3 text-xs font-bold text-rose-200"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{tr.googleLogoutBtn}</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onGoogleSignIn}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 text-xs font-extrabold text-stone-950 disabled:opacity-50"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{tr.googleLoginBtn}</span>
                </button>
              )}
            </div>
            {!user && isAndroidWebView && (
              <p className="mt-2 text-[11px] text-amber-300">{tr.authWebViewToast}</p>
            )}
          </section>

          {/* Hero Name & Avatar */}
          <section className="space-y-3 rounded-xl border border-stone-800 bg-stone-900/60 p-3.5">
            <label className="block text-xs font-bold text-stone-300">
              نام نمایشی قهرمان
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={24}
                value={nameInput}
                onChange={(e) => onNameInputChange(e.target.value)}
                className="min-h-[44px] flex-1 rounded-xl border border-stone-700 bg-stone-950 px-3 text-sm text-stone-100 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={onSaveProfileName}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 text-xs font-extrabold text-stone-950 hover:bg-emerald-400"
              >
                <Save className="h-4 w-4" />
                <span>ذخیره</span>
              </button>
            </div>

            <div className="text-xs font-bold text-stone-300">انتخاب تصویر پروفایل</div>
            <div className="grid grid-cols-5 gap-2">
              {AVATAR_OPTIONS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => onSelectAvatar(av.id)}
                  className={`overflow-hidden rounded-xl border-2 p-0.5 transition-all ${
                    profile.avatarId === av.id
                      ? 'border-amber-400 ring-2 ring-amber-400/30'
                      : 'border-stone-800 opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeGameImage
                    src={av.image}
                    alt={av.labelFa}
                    className="aspect-square w-full rounded-lg object-cover"
                  />
                </button>
              ))}
            </div>
          </section>

          {/* Audio, Controls & Language */}
          <section className="space-y-3 rounded-xl border border-stone-800 bg-stone-900/60 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-300">زبان رابط کاربری</span>
              <div className="flex gap-1.5">
                {(['fa', 'en', 'ar'] as AppLanguage[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => onLanguageChange(l)}
                    className={`min-h-[36px] rounded-lg border px-2.5 text-xs font-bold ${
                      profile.language === l
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-stone-700 bg-stone-800 text-stone-400'
                    }`}
                  >
                    {l === 'fa' ? 'فارسی' : l === 'en' ? 'EN' : 'العربية'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onToggleMute}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-stone-700 bg-stone-800 px-3 text-xs font-bold text-stone-200"
              >
                {profile.muted ? (
                  <VolumeX className="h-4 w-4 text-rose-400" />
                ) : (
                  <Volume2 className="h-4 w-4 text-emerald-400" />
                )}
                <span>{profile.muted ? 'بی‌صدا' : 'صدای بازی فعال'}</span>
              </button>

              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={profile.volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                className="w-32 accent-amber-400"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-stone-300">جوی‌استیک موبایل</span>
              <div className="flex gap-1.5">
                {(['DYNAMIC', 'FIXED'] as JoystickMode[]).map((jm) => (
                  <button
                    key={jm}
                    type="button"
                    onClick={() => onJoystickModeChange(jm)}
                    className={`min-h-[36px] rounded-lg border px-2.5 text-xs font-bold ${
                      profile.joystickMode === jm
                        ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                        : 'border-stone-700 bg-stone-800 text-stone-400'
                    }`}
                  >
                    {jm === 'DYNAMIC' ? 'شناور' : 'ثابت'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-300">لرزش لمسی (Haptics)</span>
              <button
                type="button"
                onClick={onHapticsToggle}
                className={`min-h-[36px] rounded-lg border px-3 text-xs font-bold ${
                  profile.hapticsEnabled
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-stone-700 bg-stone-800 text-stone-400'
                }`}
              >
                {profile.hapticsEnabled ? 'فعال' : 'خاموش'}
              </button>
            </div>
          </section>

          {/* GDevelop 5, Godot 4.7.2 Exports & Scenario Book */}
          <section className="space-y-2.5 rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3.5">
            <div className="text-xs font-extrabold text-cyan-300">
              خروجی موتورهای بازی‌سازی و مستندات
            </div>

            {onOpenBook && (
              <button
                type="button"
                onClick={onOpenBook}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/50 bg-cyan-500/15 px-3 text-xs font-extrabold text-cyan-200 hover:bg-cyan-500/25"
              >
                <BookOpen className="h-4 w-4" />
                <span>مطالعه کتاب جامع سناریو و GDevelop 5</span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onDownloadGDevelopZip}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-stone-700 bg-stone-800 px-2.5 text-xs font-bold text-stone-100 hover:bg-stone-700"
              >
                <Download className="h-4 w-4 text-amber-400" />
                <span>پروژه GDevelop 5 (.zip)</span>
              </button>
              <button
                type="button"
                onClick={onDownloadGDevelopJson}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-stone-700 bg-stone-800 px-2.5 text-xs font-bold text-stone-100 hover:bg-stone-700"
              >
                <FileCode2 className="h-4 w-4 text-sky-400" />
                <span>فایل GDevelop (.json)</span>
              </button>
            </div>

            <button
              type="button"
              disabled={godotExportBusy}
              onClick={onDownloadGodotZip}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-3 text-xs font-extrabold text-stone-950 hover:bg-amber-400 disabled:opacity-60"
            >
              {godotExportBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Gamepad2 className="h-4 w-4" />
              )}
              <span>دانلود پروژه کامل Godot 4.7.2 با تمام دارایی‌ها (.zip)</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
