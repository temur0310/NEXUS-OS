import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  Folder,
  Grid2x2,
  Lock,
  Plus,
  Search,
  Settings,
  User,
  Wallet,
  CheckSquare,
  FileText,
} from 'lucide-react';
import {
  DESKTOP_APP_MAP,
  DESKTOP_APPS,
  ROUTE_TO_APP_ID,
  WALLPAPERS,
  type DesktopAppId,
} from '../../config/desktopApps';
import {
  computeDefaultIconPositions,
  TOP_BAR_HEIGHT,
  useDesktopStore,
} from '../../store/useDesktopStore';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import { hydrateFromLocalDb, startLocalDbAutoSync } from '../../platform';
import { formatLocalizedBarDate, formatLocalizedTime, useI18n } from '../../i18n/translations';
import { applyThemeToDocument } from '../../utils/format';
import { AmbientParticles } from './AmbientParticles';
import { NexusCore } from './NexusCore';
import { DesktopIcon } from './DesktopIcon';
import { WindowManager } from './WindowManager';
import { TopSystemBar } from './TopSystemBar';
import { Dock } from './Dock';
import { ApplicationLauncher } from './ApplicationLauncher';
import { type ContextMenuTarget, DesktopContextMenu } from './DesktopContextMenu';
import { AppContentRenderer } from './AppContentRenderer';

export function DesktopEnvironment() {
  const location = useLocation();
  const navigate = useNavigate();

  const windows = useDesktopStore((s) => s.windows);
  const activeWindowId = useDesktopStore((s) => s.activeWindowId);
  const iconPositions = useDesktopStore((s) => s.iconPositions);
  const customFolders = useDesktopStore((s) => s.customFolders);
  const selectedIconId = useDesktopStore((s) => s.selectedIconId);
  const wallpaper = useDesktopStore((s) => s.wallpaper);
  const iconSize = useDesktopStore((s) => s.iconSize);
  const reducedAnimations = useDesktopStore((s) => s.reducedAnimations);
  const desktopRefreshTick = useDesktopStore((s) => s.desktopRefreshTick);
  const locked = useDesktopStore((s) => s.locked);

  const openApp = useDesktopStore((s) => s.openApp);
  const closeWindow = useDesktopStore((s) => s.closeWindow);
  const setSelectedIconId = useDesktopStore((s) => s.setSelectedIconId);
  const moveIcon = useDesktopStore((s) => s.moveIcon);
  const arrangeIcons = useDesktopStore((s) => s.arrangeIcons);
  const syncViewportLayout = useDesktopStore((s) => s.syncViewportLayout);
  const showDesktopToggle = useDesktopStore((s) => s.showDesktopToggle);
  const cycleWindows = useDesktopStore((s) => s.cycleWindows);
  const setLauncherOpen = useDesktopStore((s) => s.setLauncherOpen);
  const setAltTabOpen = useDesktopStore((s) => s.setAltTabOpen);
  const setLocked = useDesktopStore((s) => s.setLocked);

  const settings = usePersonalOSStore((s) => s.settings);
  const setCommandPaletteOpen = usePersonalOSStore((s) => s.setCommandPaletteOpen);
  const openQuickCreate = usePersonalOSStore((s) => s.openQuickCreate);
  const { lang, t, appName } = useI18n();

  const [contextMenu, setContextMenu] = useState<ContextMenuTarget | null>(null);
  const [wallpaperImgError, setWallpaperImgError] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [mobileAppId, setMobileAppId] = useState<DesktopAppId | null>(null);
  const [lockClock, setLockClock] = useState(() => new Date());

  const activeWallpaper = useMemo(
    () => WALLPAPERS.find((w) => w.id === wallpaper) ?? WALLPAPERS[0],
    [wallpaper]
  );

  // Reset image fallback state when wallpaper changes
  useEffect(() => {
    setWallpaperImgError(false);
  }, [wallpaper]);

  // Sync user theme & accent + reduced motion class
  useEffect(() => {
    applyThemeToDocument(settings.theme, settings.accent);
  }, [settings.theme, settings.accent]);

  useEffect(() => {
    if (reducedAnimations) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
  }, [reducedAnimations]);

  // Track responsive viewport breakpoint and reflow desktop icons + clamp windows so nothing clips behind Dock
  useEffect(() => {
    syncViewportLayout(window.innerWidth, window.innerHeight);
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        syncViewportLayout(window.innerWidth, window.innerHeight);
      }, 60);
    };
    window.addEventListener('resize', onResize);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, [syncViewportLayout]);

  // Automatically hydrate and persist workspace directly in embedded Windows SQLite
  useEffect(() => {
    let stopSync = () => {};
    void hydrateFromLocalDb()
      .then(() => {
        syncViewportLayout(window.innerWidth, window.innerHeight);
        stopSync = startLocalDbAutoSync();
      })
      .catch(() => {});
    return () => stopSync();
  }, [syncViewportLayout]);

  // Initialize default icon grid positions once on first visit
  useEffect(() => {
    if (Object.keys(iconPositions).length === 0) {
      arrangeIcons();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Route-to-Window bridge so existing internal module navigate('/...') calls open real OS windows
  useEffect(() => {
    if (location.pathname && location.pathname !== '/') {
      const targetApp = ROUTE_TO_APP_ID[location.pathname];
      if (targetApp) {
        if (isMobile) {
          setMobileAppId(targetApp);
        } else {
          openApp(targetApp);
        }
      }
      navigate('/', { replace: true });
    }
  }, [location.pathname, isMobile, openApp, navigate]);

  // Lock screen clock tick
  useEffect(() => {
    if (!locked) return;
    setLockClock(new Date());
    const id = setInterval(() => setLockClock(new Date()), 10000);
    return () => clearInterval(id);
  }, [locked]);

  // Global OS Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (locked) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setLocked(false);
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        openQuickCreate('task');
        return;
      }

      if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        setAltTabOpen(true);
        cycleWindows();
        return;
      }

      if ((e.altKey && e.key.toLowerCase() === 'd') || (e.metaKey && e.shiftKey && e.key.toLowerCase() === 'd')) {
        e.preventDefault();
        showDesktopToggle();
        return;
      }

      if (e.key === 'Escape') {
        setContextMenu(null);
        setLauncherOpen(false);
        setAltTabOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    locked,
    setLocked,
    setCommandPaletteOpen,
    openQuickCreate,
    setAltTabOpen,
    cycleWindows,
    showDesktopToggle,
    setLauncherOpen,
  ]);

  const desktopShortcutApps = useMemo(
    () => DESKTOP_APPS.filter((a) => a.showOnDesktop),
    []
  );

  const fallbackPositions = useMemo(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
    return computeDefaultIconPositions(vw, vh);
  }, []);

  const handleOpenApp = (appId: DesktopAppId) => {
    if (isMobile) {
      setMobileAppId(appId);
    } else {
      openApp(appId);
    }
  };

  const displayName = settings.name.trim() || 'User';

  const lockScreenOverlay = (
    <AnimatePresence>
      {locked && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={() => setLocked(false)}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#06080e]/92 backdrop-blur-2xl text-white cursor-pointer select-none px-4"
        >
          <div className="font-mono text-5xl sm:text-6xl font-medium tracking-tight tabular-nums text-[#F4F6FC]">
            {formatLocalizedTime(lockClock, lang)}
          </div>
          <p className="mt-2 text-sm text-[#9CA5B8]">
            {formatLocalizedBarDate(lockClock, lang)}
          </p>
          <div className="mt-10 flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-full bg-[#7C6CF0]/22 border border-[#9B8FFA]/45 flex items-center justify-center shadow-[0_0_28px_rgba(124,108,240,0.28)]">
              <User className="w-7 h-7 text-[#C9C3FF]" />
            </div>
            <p className="font-display text-base font-semibold tracking-tight">{displayName}</p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLocked(false);
              }}
              className="mt-2 inline-flex items-center gap-2 rounded-lg bg-[#7C6CF0] hover:bg-[#8D7FF5] px-6 py-2.5 text-xs font-semibold text-white shadow-lg shadow-[#7C6CF0]/25 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              {t.unlockNexus}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Dedicated Mobile OS-Inspired Interface (< 768px)
  if (isMobile) {
    const activeMobileDef = mobileAppId ? DESKTOP_APP_MAP[mobileAppId] : null;
    return (
      <div className="relative h-screen w-screen overflow-hidden bg-[#080a0f] text-white flex flex-col select-none">
        {/* Wallpaper Backdrop */}
        <div
          className="fixed inset-0 z-0"
          style={{ background: activeWallpaper.fallbackCss }}
        >
          {activeWallpaper.imageUrl && !wallpaperImgError && (
            <img
              src={activeWallpaper.imageUrl}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setWallpaperImgError(true)}
              className="w-full h-full object-cover opacity-85"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#07090f]/70 via-[#07090f]/45 to-[#07090f]/85" />
        </div>

        {/* Mobile OS Status Bar */}
        <header className="relative z-10 min-h-[2.75rem] pt-[env(safe-area-inset-top)] px-4 flex items-center justify-between bg-black/35 backdrop-blur-md border-b border-white/[0.08]">
          <span className="font-display text-xs font-semibold tracking-wider text-white">
            NEXUS OS
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Search"
              className="p-2 rounded-lg text-[#C7CEE0] hover:bg-white/10"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => openQuickCreate('task')}
              aria-label="Quick Create"
              className="p-2 rounded-lg text-[#C7CEE0] hover:bg-white/10"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Mobile Home Screen */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 pt-3 pb-24">
          <div className="flex flex-col items-center py-2">
            <NexusCore compact />
            <p className="text-[11px] tracking-[0.2em] text-[#B8C0D4]/75 mt-1">
              {t.tagline}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-3">
            {DESKTOP_APPS.map((app) => {
              const Icon = app.icon;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setMobileAppId(app.id)}
                  className="flex flex-col items-center gap-1.5 py-2 rounded-xl active:scale-95 transition-transform"
                >
                  <div
                    className="w-12 h-12 rounded-[14px] flex items-center justify-center bg-[#141925]/90 border border-white/[0.12] shadow-lg"
                    style={{
                      backgroundImage: `linear-gradient(155deg, ${app.accentColor}28 0%, rgba(20, 25, 37, 0.94) 70%)`,
                    }}
                  >
                    <Icon className="w-5 h-5" style={{ color: app.accentColor }} />
                  </div>
                  <span className="text-[10px] font-medium text-[#E8ECF6] text-center leading-tight line-clamp-1 w-full">
                    {appName(app.id).shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Bottom OS Dock */}
        <nav className="fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] inset-x-4 z-20 h-16 rounded-2xl bg-[#111521]/85 backdrop-blur-2xl border border-white/[0.12] flex items-center justify-around px-2 shadow-2xl">
          {[
            { id: 'dashboard' as DesktopAppId, icon: Grid2x2 },
            { id: 'tasks' as DesktopAppId, icon: CheckSquare },
            { id: 'finance' as DesktopAppId, icon: Wallet },
            { id: 'notes' as DesktopAppId, icon: FileText },
            { id: 'settings' as DesktopAppId, icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = mobileAppId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMobileAppId(item.id)}
                className={`flex flex-col items-center justify-center gap-1 min-w-[52px] min-h-[44px] rounded-xl text-[10px] font-medium ${
                  active ? 'text-[#A396F8]' : 'text-[#A9B2C6]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{appName(item.id).shortLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Full-Screen Mobile OS App Sheet */}
        <AnimatePresence>
          {mobileAppId && activeMobileDef && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-0 z-40 flex flex-col bg-[var(--bg-main)] text-[var(--text-primary)]"
            >
              <div className="min-h-[3rem] pt-[env(safe-area-inset-top)] px-3 flex items-center justify-between bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileAppId(null)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] px-2 py-1.5 rounded-lg"
                >
                  <ChevronLeft className="w-4 h-4" />
                  {t.desktop}
                </button>
                <span className="font-display text-sm font-semibold text-[var(--text-primary)] truncate">
                  {appName(mobileAppId).title}
                </span>
                <div className="w-16" />
              </div>
              <div className="flex-1 overflow-y-auto p-4 pb-[calc(2.5rem+env(safe-area-inset-bottom))] select-text">
                <AppContentRenderer appId={mobileAppId} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {lockScreenOverlay}
      </div>
    );
  }

  // Primary Desktop & Tablet OS Environment
  return (
    <div
      onClick={() => {
        setSelectedIconId(null);
        setContextMenu(null);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        setSelectedIconId(null);
        setContextMenu({ kind: 'desktop', x: e.clientX, y: e.clientY });
      }}
      className="relative h-screen w-screen overflow-hidden bg-[#080a0f] select-none"
    >
      {/* Layer 0: Deep Dark Atmospheric Wallpaper */}
      <div
        className="fixed inset-0 z-0 overflow-hidden"
        style={{ background: activeWallpaper.fallbackCss }}
      >
        {activeWallpaper.imageUrl && !wallpaperImgError && (
          <img
            src={activeWallpaper.imageUrl}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setWallpaperImgError(true)}
            className="w-full h-full object-cover opacity-90"
          />
        )}
        {/* Subtle atmospheric vignette for icon & core legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,rgba(5,7,12,0.58)_100%)]"
        />
      </div>

      {/* Layer 1: Subtle Ambient Floating Particles */}
      <AmbientParticles />

      {/* Layer 2: Minimal Top System Bar */}
      <TopSystemBar />

      {/* Layer 3: Desktop Canvas — Central NEXUS Core + Draggable Grid Icons */}
      <motion.div
        key={desktopRefreshTick}
        initial={reducedAnimations ? false : { opacity: 0.7 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
        style={{ top: TOP_BAR_HEIGHT }}
        className="fixed inset-x-0 bottom-0 z-[2]"
      >
        {/* Central NEXUS Core Entity */}
        <div className="absolute inset-0 flex items-center justify-center pb-14 pointer-events-none">
          <NexusCore />
        </div>

        {/* Desktop Application Icons */}
        {desktopShortcutApps.map((app) => {
          const pos = iconPositions[app.id] ?? fallbackPositions[app.id] ?? { x: 20, y: 18 };
          const running = windows.some((w) => w.appId === app.id);
          return (
            <DesktopIcon
              key={app.id}
              id={app.id}
              label={appName(app.id).shortLabel}
              icon={app.icon}
              accentColor={app.accentColor}
              x={pos.x}
              y={pos.y}
              size={iconSize}
              selected={selectedIconId === app.id}
              running={running}
              onSelect={() => setSelectedIconId(app.id)}
              onOpen={() => handleOpenApp(app.id)}
              onMove={(nx, ny) => moveIcon(app.id, nx, ny)}
              onContextMenu={(e) =>
                setContextMenu({ kind: 'app', appId: app.id, x: e.clientX, y: e.clientY })
              }
            />
          );
        })}

        {/* User-Created Desktop Folders */}
        {customFolders.map((folder) => (
          <DesktopIcon
            key={folder.id}
            id={folder.id}
            label={folder.name}
            icon={Folder}
            accentColor="#8B7CF6"
            x={folder.x}
            y={folder.y}
            size={iconSize}
            selected={selectedIconId === folder.id}
            onSelect={() => setSelectedIconId(folder.id)}
            onOpen={() => openApp('files')}
            onMove={(nx, ny) => moveIcon(folder.id, nx, ny)}
            onContextMenu={(e) =>
              setContextMenu({ kind: 'folder', folderId: folder.id, x: e.clientX, y: e.clientY })
            }
          />
        ))}
      </motion.div>

      {/* Layer 4: Multi-Window Manager */}
      <WindowManager />

      {/* Layer 5: Floating Translucent Bottom Dock */}
      <Dock
        onIconContextMenu={(e, appId) =>
          setContextMenu({ kind: 'app', appId, x: e.clientX, y: e.clientY })
        }
      />

      {/* Layer 6: Application Launcher & Context Menus */}
      <ApplicationLauncher />
      <DesktopContextMenu menu={contextMenu} onClose={() => setContextMenu(null)} />

      {/* Optional Active Window Keyboard Close Hint (invisible functional guard for activeWindowId) */}
      {activeWindowId && (
        <span className="sr-only" data-active-window={activeWindowId} onClick={() => closeWindow(activeWindowId)} />
      )}

      {/* Layer 7: NEXUS OS Lock Screen */}
      {lockScreenOverlay}
    </div>
  );
}
