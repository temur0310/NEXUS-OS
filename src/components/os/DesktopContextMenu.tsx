import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  FolderPlus,
  Grid2x2,
  Image,
  LayoutGrid,
  Minimize2,
  Monitor,
  Pin,
  RefreshCw,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { type DesktopAppId } from '../../config/desktopApps';
import { useI18n } from '../../i18n/translations';
import { useDesktopStore } from '../../store/useDesktopStore';

export type ContextMenuTarget =
  | { kind: 'desktop'; x: number; y: number }
  | { kind: 'app'; appId: DesktopAppId; x: number; y: number }
  | { kind: 'folder'; folderId: string; x: number; y: number };

interface DesktopContextMenuProps {
  menu: ContextMenuTarget | null;
  onClose: () => void;
}

export function DesktopContextMenu({ menu, onClose }: DesktopContextMenuProps) {
  const openApp = useDesktopStore((s) => s.openApp);
  const pinnedDock = useDesktopStore((s) => s.pinnedDock);
  const togglePinDock = useDesktopStore((s) => s.togglePinDock);
  const windows = useDesktopStore((s) => s.windows);
  const closeWindow = useDesktopStore((s) => s.closeWindow);
  const minimizeWindow = useDesktopStore((s) => s.minimizeWindow);
  const createFolder = useDesktopStore((s) => s.createFolder);
  const deleteFolder = useDesktopStore((s) => s.deleteFolder);
  const arrangeIcons = useDesktopStore((s) => s.arrangeIcons);
  const cycleWallpaper = useDesktopStore((s) => s.cycleWallpaper);
  const minimizeAll = useDesktopStore((s) => s.minimizeAll);
  const showDesktopToggle = useDesktopStore((s) => s.showDesktopToggle);
  const refreshDesktop = useDesktopStore((s) => s.refreshDesktop);
  const setLauncherOpen = useDesktopStore((s) => s.setLauncherOpen);
  const { t, appName } = useI18n();

  useEffect(() => {
    if (!menu) return;
    const onDown = () => onClose();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('click', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('click', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [menu, onClose]);

  if (!menu) return null;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const menuW = 220;
  const menuH = 260;
  const left = Math.min(menu.x, vw - menuW - 12);
  const top = Math.min(menu.y, vh - menuH - 12);

  const run = (fn: () => void) => () => {
    fn();
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.12 }}
        style={{ left, top, width: menuW }}
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
        className="fixed z-[130] rounded-xl bg-[#121622]/96 border border-white/[0.13] backdrop-blur-2xl shadow-2xl p-1.5 text-xs text-[#DCE1EC] select-none"
      >
        {menu.kind === 'desktop' && (
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={run(() => setLauncherOpen(true))}
              className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
            >
              <Grid2x2 className="w-3.5 h-3.5 text-[#9B8FFA]" />
              {t.openLauncher}
            </button>
            <button
              type="button"
              onClick={run(() => createFolder(menu.x, menu.y - 36))}
              className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5 text-[#9299A8]" />
              {t.newFolder}
            </button>
            <button
              type="button"
              onClick={run(arrangeIcons)}
              className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#9299A8]" />
              {t.arrangeIcons}
            </button>
            <button
              type="button"
              onClick={run(cycleWallpaper)}
              className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
            >
              <Image className="w-3.5 h-3.5 text-[#9299A8]" />
              {t.changeWallpaper}
            </button>
            <div className="my-1 border-t border-white/[0.08]" />
            <button
              type="button"
              onClick={run(minimizeAll)}
              className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5 text-[#9299A8]" />
              {t.minimizeAllWindows}
            </button>
            <button
              type="button"
              onClick={run(showDesktopToggle)}
              className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
            >
              <Monitor className="w-3.5 h-3.5 text-[#9299A8]" />
              {t.showDesktop}
            </button>
            <button
              type="button"
              onClick={run(refreshDesktop)}
              className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#9299A8]" />
              {t.refreshDesktop}
            </button>
            <div className="my-1 border-t border-white/[0.08]" />
            <button
              type="button"
              onClick={run(() => openApp('settings'))}
              className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-[#9299A8]" />
              {t.desktopSettings}
            </button>
          </div>
        )}

        {menu.kind === 'app' && (() => {
          const win = windows.find((w) => w.appId === menu.appId);
          const isPinned = pinnedDock.includes(menu.appId);
          return (
            <div className="space-y-0.5">
              <div className="px-2.5 py-1 text-[11px] font-semibold text-white border-b border-white/[0.08] mb-1 truncate">
                {appName(menu.appId).title}
              </div>
              <button
                type="button"
                onClick={run(() => openApp(menu.appId))}
                className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
              >
                <Grid2x2 className="w-3.5 h-3.5 text-[#9B8FFA]" />
                {win ? t.focusWindow : t.openApplication}
              </button>
              <button
                type="button"
                onClick={run(() => togglePinDock(menu.appId))}
                className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
              >
                <Pin className="w-3.5 h-3.5 text-[#9299A8]" />
                {isPinned ? t.unpinFromDock : t.pinToDock}
              </button>
              {win && (
                <>
                  <div className="my-1 border-t border-white/[0.08]" />
                  <button
                    type="button"
                    onClick={run(() => minimizeWindow(win.id))}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
                  >
                    <Minimize2 className="w-3.5 h-3.5 text-[#9299A8]" />
                    {t.minimizeWindow}
                  </button>
                  <button
                    type="button"
                    onClick={run(() => closeWindow(win.id))}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    {t.closeWindow}
                  </button>
                </>
              )}
            </div>
          );
        })()}

        {menu.kind === 'folder' && (
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={run(() => openApp('files'))}
              className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/[0.08] cursor-pointer"
            >
              <Grid2x2 className="w-3.5 h-3.5 text-[#9B8FFA]" />
              {t.openInFileManager}
            </button>
            <button
              type="button"
              onClick={run(() => deleteFolder(menu.folderId))}
              className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.removeFolder}
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
