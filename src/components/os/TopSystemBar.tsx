import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Archive,
  Bell,
  Copy,
  Grid2x2,
  Lock,
  Minus,
  Minimize2,
  Moon,
  Power,
  RefreshCw,
  Search,
  Settings,
  Square,
  Sun,
  Trash2,
  User,
  Wifi,
  X,
} from 'lucide-react';
import { ROUTE_TO_APP_ID } from '../../config/desktopApps';
import {
  closeNativeWindow,
  isNativeWindowMaximized,
  isWindowsApp,
  minimizeNativeWindow,
  startNativeWindowDrag,
  toggleMaximizeNativeWindow,
} from '../../platform';
import {
  formatLocalizedBarDate,
  formatLocalizedTime,
  useI18n,
  type AppLanguage,
} from '../../i18n/translations';
import { useDesktopStore } from '../../store/useDesktopStore';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import { applyThemeToDocument } from '../../utils/format';

type OpenMenu = 'system' | 'notifications' | 'profile' | 'power' | null;

const LANG_ORDER: AppLanguage[] = ['Uzbek', 'English', 'Russian'];
const LANG_SHORT: Record<AppLanguage, string> = {
  Uzbek: 'UZ',
  English: 'EN',
  Russian: 'RU',
};

export function TopSystemBar() {
  const windows = useDesktopStore((s) => s.windows);
  const activeWindowId = useDesktopStore((s) => s.activeWindowId);
  const openApp = useDesktopStore((s) => s.openApp);
  const minimizeAll = useDesktopStore((s) => s.minimizeAll);
  const showDesktopToggle = useDesktopStore((s) => s.showDesktopToggle);
  const setLauncherOpen = useDesktopStore((s) => s.setLauncherOpen);
  const setLocked = useDesktopStore((s) => s.setLocked);
  const refreshDesktop = useDesktopStore((s) => s.refreshDesktop);
  const closeWindow = useDesktopStore((s) => s.closeWindow);
  const toggleMaximizeWindow = useDesktopStore((s) => s.toggleMaximizeWindow);

  const settings = usePersonalOSStore((s) => s.settings);
  const updateSettings = usePersonalOSStore((s) => s.updateSettings);
  const notifications = usePersonalOSStore((s) => s.notifications);
  const markNotificationRead = usePersonalOSStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = usePersonalOSStore((s) => s.markAllNotificationsRead);
  const setCommandPaletteOpen = usePersonalOSStore((s) => s.setCommandPaletteOpen);

  const { lang, t, appName } = useI18n();

  const [menu, setMenu] = useState<OpenMenu>(null);
  const [now, setNow] = useState(() => new Date());
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [nativeDesktop] = useState(() => isWindowsApp());
  const [nativeMaximized, setNativeMaximized] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!nativeDesktop) return;
    void isNativeWindowMaximized().then(setNativeMaximized);
  }, [nativeDesktop]);

  const handleBarMouseDown = (e: React.MouseEvent<HTMLElement>) => {
    if (!nativeDesktop || e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, [role="menu"]')) return;
    void startNativeWindowDrag();
  };

  const handleBarDoubleClick = (e: React.MouseEvent<HTMLElement>) => {
    if (!nativeDesktop) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, [role="menu"]')) return;
    void toggleMaximizeNativeWindow().then(setNativeMaximized);
  };

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setMenu(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(null);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const activeWindow = windows.find((w) => w.id === activeWindowId && !w.minimized) ?? null;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const toggleTheme = () => {
    const next = settings.theme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: next });
    applyThemeToDocument(next, settings.accent);
  };

  const cycleLanguage = () => {
    const idx = LANG_ORDER.indexOf(lang);
    const next = LANG_ORDER[(idx + 1) % LANG_ORDER.length];
    updateSettings({ language: next });
  };

  const displayName = settings.name.trim() || 'User';

  return (
    <header
      ref={barRef}
      onMouseDown={handleBarMouseDown}
      onDoubleClick={handleBarDoubleClick}
      className="fixed top-0 inset-x-0 z-[100] h-9 px-3 flex items-center justify-between gap-2 bg-[var(--os-bar-bg)] backdrop-blur-xl border-b border-white/[0.08] text-[#E9ECF4] select-none"
    >
      {/* Left Zone: NEXUS OS Logo, System Menu & Active App */}
      <div className="flex items-center gap-1.5 min-w-0 max-w-[calc(50%-96px)]">
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenu(menu === 'system' ? null : 'system')}
            className={`flex items-center gap-2 rounded-md px-2 py-1 text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              menu === 'system' ? 'bg-white/12 text-white' : 'hover:bg-white/[0.08]'
            }`}
          >
            <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
              <circle cx="10" cy="10" r="7.5" fill="none" stroke="#9B8FFA" strokeWidth="1.5" />
              <circle cx="10" cy="10" r="2.8" fill="#B6AEFF" />
            </svg>
            <span className="font-display">NEXUS OS</span>
          </button>

          <AnimatePresence>
            {menu === 'system' && (
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.13 }}
                className="absolute left-0 mt-1.5 w-56 rounded-xl bg-[#121622]/95 border border-white/[0.12] backdrop-blur-xl shadow-2xl py-1.5 text-xs text-[#D6DCE8] z-[110]"
              >
                <div className="px-3 py-2 border-b border-white/[0.08]">
                  <p className="font-display font-semibold text-white">NEXUS OS</p>
                  <p className="text-[11px] text-[#8E96A8]">{t.tagline}</p>
                </div>
                <div className="p-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(null);
                      setLauncherOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
                  >
                    <Grid2x2 className="w-3.5 h-3.5 text-[#9B8FFA]" />
                    {t.appLauncher}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(null);
                      openApp('settings');
                    }}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#9299A8]" />
                    {t.systemSettings}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(null);
                      openApp('archive');
                    }}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5 text-[#9299A8]" />
                    {t.archive}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(null);
                      openApp('trash');
                    }}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-[#9299A8]" />
                    {t.trash}
                  </button>
                </div>
                <div className="border-t border-white/[0.08] p-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(null);
                      minimizeAll();
                    }}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
                  >
                    <Minimize2 className="w-3.5 h-3.5 text-[#9299A8]" />
                    {t.showDesktop}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(null);
                      setLocked(true);
                    }}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-[#9299A8]" />
                    {t.lockScreen}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <span className="h-3.5 w-px bg-white/12 shrink-0" aria-hidden="true" />

        {/* Active Application Indicator & Window Quick Controls */}
        <span className="text-xs font-medium text-[#CFD5E2] truncate min-w-0">
          {activeWindow ? appName(activeWindow.appId).title : t.desktop}
        </span>

        {activeWindow && (
          <div className="hidden xl:flex items-center gap-1 ml-1 text-[11px] text-[#9299A8] shrink-0">
            <button
              type="button"
              onClick={() => toggleMaximizeWindow(activeWindow.id)}
              className="rounded px-2 py-0.5 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {activeWindow.maximized ? t.restore : t.maximize}
            </button>
            <button
              type="button"
              onClick={() => closeWindow(activeWindow.id)}
              className="rounded px-2 py-0.5 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.close}
            </button>
          </div>
        )}
      </div>

      {/* Center Zone: Mathematically Centered Live Date & Time */}
      <button
        type="button"
        onClick={() => openApp('calendar')}
        className="hidden sm:flex items-center gap-2 rounded-md px-2.5 py-1 text-xs font-mono tabular-nums text-[#E5E9F2] hover:bg-white/[0.08] transition-colors cursor-pointer whitespace-nowrap absolute left-1/2 -translate-x-1/2"
      >
        <span>{formatLocalizedBarDate(now, lang)}</span>
        <span className="text-white/30">·</span>
        <span>{formatLocalizedTime(now, lang)}</span>
      </button>

      {/* Right Zone: Search, Language, Network, Theme, Notifications, Profile, Power */}
      <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          title={`${t.searchWorkspace} (Ctrl + K)`}
          aria-label={t.searchWorkspace}
          className="rounded-md p-1.5 text-[#B4BCCB] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
        </button>

        {/* Quick Language Switcher (UZ / EN / RU) */}
        <button
          type="button"
          onClick={cycleLanguage}
          title={`${t.interfaceLanguage}: ${lang}`}
          aria-label={t.interfaceLanguage}
          className="rounded-md px-1.5 py-1 text-[10px] font-mono font-semibold tracking-wider text-[#C6BFFF] bg-white/[0.06] hover:bg-white/[0.12] hover:text-white transition-colors cursor-pointer"
        >
          {LANG_SHORT[lang]}
        </button>

        <span
          title={online ? 'Online' : 'Offline'}
          className="hidden md:inline-flex rounded-md p-1.5 text-[#B4BCCB]"
        >
          <Wifi className={`w-3.5 h-3.5 ${online ? 'text-[#B4BCCB]' : 'text-amber-400'}`} />
        </span>

        {/* Theme Indicator Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          title={`${t.themeMode}: ${settings.theme === 'dark' ? t.dark : t.light}`}
          aria-label={t.themeMode}
          className="rounded-md p-1.5 text-[#B4BCCB] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
        >
          {settings.theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenu(menu === 'notifications' ? null : 'notifications')}
            aria-label={t.notificationCenter}
            className="relative rounded-md p-1.5 text-[#B4BCCB] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-3.5 px-1 rounded-full bg-[#7C6CF0] text-white font-mono text-[9px] flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {menu === 'notifications' && (
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.13 }}
                className="absolute right-0 mt-1.5 w-80 max-w-[calc(100vw-2rem)] rounded-xl bg-[#121622]/95 border border-white/[0.12] backdrop-blur-xl shadow-2xl overflow-hidden z-[110]"
              >
                <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/[0.08]">
                  <span className="text-xs font-semibold text-white">{t.notificationCenter}</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] text-[#9B8FFA] hover:underline cursor-pointer"
                    >
                      {t.markAllRead}
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-white/[0.07]">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-xs text-[#9299A8] text-center">{t.noNotifications}</p>
                  ) : (
                    notifications.slice(0, 5).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setMenu(null);
                          if (n.link && ROUTE_TO_APP_ID[n.link]) {
                            openApp(ROUTE_TO_APP_ID[n.link]);
                          } else {
                            openApp('notifications');
                          }
                        }}
                        className={`w-full text-left px-3.5 py-2.5 hover:bg-white/[0.06] transition-colors cursor-pointer ${
                          !n.read ? 'bg-[#7C6CF0]/12' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-white truncate">{n.title}</span>
                          <span className="text-[10px] font-mono text-[#7F889B] shrink-0">
                            {n.timestamp}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#9BA3B4] line-clamp-2">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
                <div className="border-t border-white/[0.08] p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(null);
                      openApp('notifications');
                    }}
                    className="w-full rounded-lg py-1.5 text-[11px] font-medium text-[#B4BCCB] hover:text-white hover:bg-white/[0.06] cursor-pointer"
                  >
                    {t.openNotificationsApp}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <span className="h-3.5 w-px bg-white/12 mx-0.5" aria-hidden="true" />

        {/* User Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenu(menu === 'profile' ? null : 'profile')}
            aria-label={displayName}
            className="flex items-center gap-1.5 rounded-md px-1.5 py-0.5 hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full bg-[#7C6CF0]/28 border border-[#9B8FFA]/40 text-[#E5E2FF] flex items-center justify-center shrink-0">
              <User className="w-3 h-3" />
            </span>
            <span className="hidden xl:inline text-xs font-medium text-[#E5E9F2] max-w-[90px] truncate">
              {displayName}
            </span>
          </button>

          <AnimatePresence>
            {menu === 'profile' && (
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.13 }}
                className="absolute right-0 mt-1.5 w-52 rounded-xl bg-[#121622]/95 border border-white/[0.12] backdrop-blur-xl shadow-2xl py-1.5 text-xs text-[#D6DCE8] z-[110]"
              >
                <div className="px-3 py-2 border-b border-white/[0.08]">
                  <p className="font-semibold text-white truncate">{displayName}</p>
                  {settings.role ? (
                    <p className="text-[11px] text-[#8E96A8] truncate">{settings.role}</p>
                  ) : (
                    <p className="text-[11px] text-[#8E96A8] truncate">{t.accountSettings}</p>
                  )}
                </div>
                <div className="p-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(null);
                      openApp('settings');
                    }}
                    className="w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#9299A8]" />
                    {t.accountSettings}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Power Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenu(menu === 'power' ? null : 'power')}
            title={t.lockNexus}
            aria-label={t.lockNexus}
            className="rounded-md p-1.5 text-[#B4BCCB] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <Power className="w-3.5 h-3.5" />
          </button>

          <AnimatePresence>
            {menu === 'power' && (
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.13 }}
                className="absolute right-0 mt-1.5 w-48 rounded-xl bg-[#121622]/95 border border-white/[0.12] backdrop-blur-xl shadow-2xl p-1 text-xs text-[#D6DCE8] z-[110]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenu(null);
                    setLocked(true);
                  }}
                  className="w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-[#9B8FFA]" />
                  {t.lockNexus}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenu(null);
                    refreshDesktop();
                  }}
                  className="w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#9299A8]" />
                  {t.refreshDesktop}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenu(null);
                    showDesktopToggle();
                  }}
                  className="w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5 text-[#9299A8]" />
                  {t.toggleShowDesktop}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Native Windows / Tauri 2 Frameless Window Controls */}
        {nativeDesktop && (
          <>
            <span className="h-3.5 w-px bg-white/12 mx-0.5" aria-hidden="true" />
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => void minimizeNativeWindow()}
                title={t.minimizeWindow}
                aria-label={t.minimizeWindow}
                className="rounded-md p-1.5 text-[#B4BCCB] hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void toggleMaximizeNativeWindow().then(setNativeMaximized)}
                title={nativeMaximized ? t.restore : t.maximize}
                aria-label={nativeMaximized ? t.restore : t.maximize}
                className="rounded-md p-1.5 text-[#B4BCCB] hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
              >
                {nativeMaximized ? <Copy className="w-3 h-3" /> : <Square className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => void closeNativeWindow()}
                title={t.closeWindow}
                aria-label={t.closeWindow}
                className="rounded-md p-1.5 text-[#B4BCCB] hover:text-white hover:bg-rose-500/80 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
