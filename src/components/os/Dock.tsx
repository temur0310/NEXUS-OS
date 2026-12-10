import React, { useEffect, useState } from 'react';
import { Grid2x2, Monitor, Plus, Search } from 'lucide-react';
import { DESKTOP_APP_MAP, type DesktopAppId } from '../../config/desktopApps';
import { formatLocalizedShortDate, formatLocalizedTime, useI18n } from '../../i18n/translations';
import { useDesktopStore } from '../../store/useDesktopStore';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';

interface DockProps {
  onIconContextMenu: (e: React.MouseEvent, appId: DesktopAppId) => void;
}

export function SystemTray() {
  const showDesktopToggle = useDesktopStore((s) => s.showDesktopToggle);
  const openApp = useDesktopStore((s) => s.openApp);
  const setCommandPaletteOpen = usePersonalOSStore((s) => s.setCommandPaletteOpen);
  const openQuickCreate = usePersonalOSStore((s) => s.openQuickCreate);
  const { lang, t } = useI18n();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-1 pl-2 ml-1 border-l border-white/[0.1]">
      <button
        type="button"
        onClick={() => openQuickCreate('task')}
        title={`${t.quickCreate} (Ctrl + Shift + N)`}
        aria-label={t.quickCreate}
        className="w-9 h-9 rounded-xl flex items-center justify-center text-[#B8C0D4] hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
      >
        <Plus className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => setCommandPaletteOpen(true)}
        title={`${t.searchWorkspace} (Ctrl + K)`}
        aria-label={t.searchWorkspace}
        className="w-9 h-9 rounded-xl flex items-center justify-center text-[#B8C0D4] hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
      >
        <Search className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={showDesktopToggle}
        title={`${t.showDesktop} (Alt + D)`}
        aria-label={t.showDesktop}
        className="w-9 h-9 rounded-xl flex items-center justify-center text-[#B8C0D4] hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
      >
        <Monitor className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => openApp('calendar')}
        className="hidden md:flex flex-col items-end justify-center px-2 py-1 rounded-lg hover:bg-white/[0.08] transition-colors cursor-pointer font-mono tabular-nums leading-tight"
      >
        <span className="text-[11px] font-medium text-[#EEF1F8]">
          {formatLocalizedTime(now, lang)}
        </span>
        <span className="text-[10px] text-[#8E96A8]">
          {formatLocalizedShortDate(now, lang)}
        </span>
      </button>
    </div>
  );
}

export function Dock({ onIconContextMenu }: DockProps) {
  const pinnedDock = useDesktopStore((s) => s.pinnedDock);
  const windows = useDesktopStore((s) => s.windows);
  const activeWindowId = useDesktopStore((s) => s.activeWindowId);
  const dockMagnification = useDesktopStore((s) => s.dockMagnification);
  const reducedAnimations = useDesktopStore((s) => s.reducedAnimations);
  const openApp = useDesktopStore((s) => s.openApp);
  const focusWindow = useDesktopStore((s) => s.focusWindow);
  const minimizeWindow = useDesktopStore((s) => s.minimizeWindow);
  const setLauncherOpen = useDesktopStore((s) => s.setLauncherOpen);
  const launcherOpen = useDesktopStore((s) => s.launcherOpen);
  const { t, appName } = useI18n();

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Running windows not already pinned
  const unpinnedRunning = windows.filter((w) => !pinnedDock.includes(w.appId));

  const handleDockClick = (appId: DesktopAppId) => {
    const existing = windows.find((w) => w.appId === appId);
    if (!existing) {
      openApp(appId);
      return;
    }
    if (existing.minimized) {
      focusWindow(existing.id);
    } else if (existing.id === activeWindowId) {
      minimizeWindow(existing.id);
    } else {
      focusWindow(existing.id);
    }
  };

  const renderAppTile = (appId: DesktopAppId, key: string) => {
    const def = DESKTOP_APP_MAP[appId];
    if (!def) return null;
    const Icon = def.icon;
    const win = windows.find((w) => w.appId === appId);
    const isRunning = Boolean(win);
    const isActive = Boolean(win && win.id === activeWindowId && !win.minimized);
    const isMinimized = Boolean(win && win.minimized);
    const isHovered = hoveredId === key;
    const localized = appName(appId);

    return (
      <div key={key} className="relative flex flex-col items-center">
        {/* Tooltip */}
        {isHovered && (
          <div className="absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-[#111520]/95 border border-white/[0.12] text-[11px] font-medium text-[#EEF1F8] whitespace-nowrap shadow-lg pointer-events-none">
            {localized.shortLabel}
            {isMinimized ? ` ${t.minimizedTag}` : ''}
          </div>
        )}

        <button
          type="button"
          onMouseEnter={() => setHoveredId(key)}
          onMouseLeave={() => setHoveredId(null)}
          onClick={() => handleDockClick(appId)}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onIconContextMenu(e, appId);
          }}
          aria-label={localized.title}
          className={`w-11 h-11 rounded-[12px] flex items-center justify-center border transition-[transform,background-color,border-color,opacity] duration-150 cursor-pointer ${
            isActive
              ? 'bg-[#7C6CF0]/26 border-[#9B8FFA]/55 shadow-[0_0_18px_rgba(124,108,240,0.3)]'
              : 'bg-white/[0.05] border-white/[0.09] hover:bg-white/[0.11] hover:border-white/[0.16]'
          } ${isMinimized ? 'opacity-65' : ''} ${
            dockMagnification && !reducedAnimations ? 'hover:-translate-y-1.5 hover:scale-110' : ''
          }`}
        >
          <Icon className="w-[20px] h-[20px]" style={{ color: def.accentColor }} strokeWidth={1.9} />
        </button>

        {/* Running / Active Indicator */}
        <span
          aria-hidden="true"
          className={`mt-1 h-[3px] rounded-full transition-all duration-150 ${
            isActive
              ? 'w-4 bg-[#A396F8]'
              : isRunning
                ? 'w-1.5 bg-white/55'
                : 'w-0 bg-transparent'
          }`}
        />
      </div>
    );
  };

  return (
    <div className="fixed bottom-3 inset-x-0 z-[95] flex justify-center px-3 pointer-events-none">
      <nav
        aria-label="NEXUS OS Dock"
        className="pointer-events-auto flex items-center gap-1.5 px-2.5 pt-2 pb-1 rounded-2xl bg-[var(--os-dock-bg)] backdrop-blur-2xl border border-white/[0.12] shadow-[0_20px_50px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] max-w-full overflow-x-auto"
      >
        {/* Home / NEXUS Application Launcher */}
        <div className="relative flex flex-col items-center pr-1.5 mr-0.5 border-r border-white/[0.1]">
          {hoveredId === '__launcher' && (
            <div className="absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-[#111520]/95 border border-white/[0.12] text-[11px] font-medium text-[#EEF1F8] whitespace-nowrap shadow-lg pointer-events-none">
              {t.appLauncher}
            </div>
          )}
          <button
            type="button"
            onMouseEnter={() => setHoveredId('__launcher')}
            onMouseLeave={() => setHoveredId(null)}
            onClick={() => setLauncherOpen(!launcherOpen)}
            aria-label={t.appLauncher}
            className={`w-11 h-11 rounded-[12px] flex items-center justify-center border transition-[transform,background-color,border-color] duration-150 cursor-pointer ${
              launcherOpen
                ? 'bg-[#7C6CF0] border-[#A396F8] text-white'
                : 'bg-[#7C6CF0]/20 border-[#9B8FFA]/35 text-[#C6BFFF] hover:bg-[#7C6CF0]/32'
            } ${dockMagnification && !reducedAnimations ? 'hover:-translate-y-1.5 hover:scale-110' : ''}`}
          >
            <Grid2x2 className="w-5 h-5" />
          </button>
          <span className="mt-1 h-[3px] w-0" />
        </div>

        {/* Pinned Applications */}
        <div className="flex items-center gap-1.5">
          {pinnedDock.map((appId) => renderAppTile(appId, `pin-${appId}`))}
        </div>

        {/* Unpinned Running & Minimized Windows */}
        {unpinnedRunning.length > 0 && (
          <div className="flex items-center gap-1.5 pl-1.5 ml-0.5 border-l border-white/[0.1]">
            {unpinnedRunning.map((win) => renderAppTile(win.appId, `run-${win.id}`))}
          </div>
        )}

        {/* System Tray */}
        <SystemTray />
      </nav>
    </div>
  );
}

export const Taskbar = Dock;
