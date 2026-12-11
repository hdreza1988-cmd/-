export type AppLanguage = 'fa' | 'en' | 'ar';

export interface UiTranslation {
  dir: 'rtl' | 'ltr';
  gameTitle: string;
  subtitle: string;
  defaultHeroName: string;
  tabBattle: string;
  tabMissions: string;
  tabShop: string;
  tabBag: string;
  tabMedals: string;
  menuBtn: string;
  leaderboardBtn: string;
  leaderboardTitle: string;
  profileSection: string;
  unlockPreviousToast: string;
  profileSavedToast: string;
  primarySetToast: string;
  authCancelledToast: string;
  authWebViewToast: string;
  authDomainToast: string;
  authNetworkToast: string;
  authNativeConfigToast: string;
  googleLoginBtn: string;
  googleLogoutBtn: string;
  errorLeaderboard: string;
  gdevelopExportSuccess: string;
  godotExportSuccess: string;
}

export const TRANSLATIONS: Record<AppLanguage, UiTranslation> = {
  fa: {
    dir: 'rtl',
    gameTitle: 'تفنگدار بی‌کران',
    subtitle: 'نبرد بقای تاکتیکی در ۵ اقلیم پویا',
    defaultHeroName: 'تفنگدار بی‌نام',
    tabBattle: 'نبرد',
    tabMissions: 'مأموریت',
    tabShop: 'فروشگاه',
    tabBag: 'کوله‌پشتی',
    tabMedals: 'مدال‌ها',
    menuBtn: 'منو',
    leaderboardBtn: 'رتبه‌بندی',
    leaderboardTitle: 'جدول رده‌بندی جهانی',
    profileSection: 'پروفایل و تنظیمات',
    unlockPreviousToast: 'ابتدا مرحله قبلی را با پیروزی کامل کنید تا این مرحله باز شود.',
    profileSavedToast: 'نام قهرمان با موفقیت ذخیره شد.',
    primarySetToast: 'سلاح اصلی میدان نبرد تغییر کرد.',
    authCancelledToast: 'ورود به حساب گوگل لغو شد.',
    authWebViewToast:
      'مرورگر داخلی APK اجازه OAuth گوگل را نمی‌دهد. از نسخه APK بومی یا مرورگر Chrome استفاده کنید.',
    authDomainToast: 'دامنه فعلی در Firebase Auth مجاز نیست.',
    authNetworkToast: 'خطای اتصال به اینترنت هنگام ورود گوگل. دوباره تلاش کنید.',
    authNativeConfigToast:
      'تنظیمات ورود بومی گوگل (SHA-1 یا google-services.json) روی این بیلد کامل نیست.',
    googleLoginBtn: 'ورود با حساب گوگل',
    googleLogoutBtn: 'خروج از حساب گوگل',
    errorLeaderboard: 'خطا در دریافت جدول رده‌بندی جهانی.',
    gdevelopExportSuccess: 'پروژه کامل GDevelop 5 با موفقیت دانلود شد.',
    godotExportSuccess: 'پروژه کامل Godot 4.7.2 با تمام دارایی‌ها و اسکریپت‌ها دانلود شد.',
  },
  en: {
    dir: 'ltr',
    gameTitle: 'Boundless Gunner',
    subtitle: 'Tactical survival across 5 dynamic biomes',
    defaultHeroName: 'Nameless Gunner',
    tabBattle: 'Battle',
    tabMissions: 'Missions',
    tabShop: 'Shop',
    tabBag: 'Arsenal',
    tabMedals: 'Medals',
    menuBtn: 'Menu',
    leaderboardBtn: 'Ranks',
    leaderboardTitle: 'Global Leaderboard',
    profileSection: 'Profile & Settings',
    unlockPreviousToast: 'Clear the previous stage first to unlock this zone.',
    profileSavedToast: 'Hero name saved successfully.',
    primarySetToast: 'Primary combat weapon updated.',
    authCancelledToast: 'Google Sign-In was cancelled.',
    authWebViewToast: 'Embedded WebView blocks Google OAuth. Use the native APK or Chrome.',
    authDomainToast: 'Current domain is not authorized in Firebase Auth.',
    authNetworkToast: 'Network error during Google Sign-In. Please retry.',
    authNativeConfigToast: 'Native Android Google Sign-In configuration (SHA-1 / google-services.json) is missing.',
    googleLoginBtn: 'Sign in with Google',
    googleLogoutBtn: 'Sign out of Google',
    errorLeaderboard: 'Failed to load global leaderboard.',
    gdevelopExportSuccess: 'Complete GDevelop 5 project package downloaded.',
    godotExportSuccess: 'Complete Godot 4.7.2 project ZIP with assets & scripts downloaded.',
  },
  ar: {
    dir: 'rtl',
    gameTitle: 'الرامي اللانهائي',
    subtitle: 'معركة البقاء التكتيكية عبر ٥ أقاليم',
    defaultHeroName: 'رامي مجهول',
    tabBattle: 'المعركة',
    tabMissions: 'المهام',
    tabShop: 'المتجر',
    tabBag: 'الترسانة',
    tabMedals: 'الأوسمة',
    menuBtn: 'القائمة',
    leaderboardBtn: 'الترتيب',
    leaderboardTitle: 'لوحة الصدارة العالمية',
    profileSection: 'الملف والإعدادات',
    unlockPreviousToast: 'أكمل المرحلة السابقة أولاً لفتح هذه المرحلة.',
    profileSavedToast: 'تم حفظ اسم البطل بنجاح.',
    primarySetToast: 'تم تعيين السلاح الرئيسي للمعركة.',
    authCancelledToast: 'تم إلغاء تسجيل الدخول بحساب Google.',
    authWebViewToast: 'متصفح WebView الداخلي لا يدعم OAuth. استخدم APK الأصلي أو Chrome.',
    authDomainToast: 'النطاق الحالي غير مصرح به في Firebase Auth.',
    authNetworkToast: 'خطأ في الشبكة أثناء تسجيل الدخول. حاول مرة أخرى.',
    authNativeConfigToast: 'إعدادات تسجيل الدخول الأصلي لـ Android غير مكتملة.',
    googleLoginBtn: 'الدخول بحساب Google',
    googleLogoutBtn: 'تسجيل الخروج من Google',
    errorLeaderboard: 'تعذر تحميل لوحة الصدارة العالمية.',
    gdevelopExportSuccess: 'تم تنزيل مشروع GDevelop 5 بنجاح.',
    godotExportSuccess: 'تم تنزيل مشروع Godot 4.7.2 الكامل بنجاح.',
  },
};
