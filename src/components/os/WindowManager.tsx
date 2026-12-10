import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DESKTOP_APP_MAP } from '../../config/desktopApps';
import {
  DOCK_RESERVED_HEIGHT,
  TOP_BAR_HEIGHT,
  useDesktopStore,
} from '../../store/useDesktopStore';
import { ApplicationWindow } from './ApplicationWindow';

export function WindowManager() {
  const windows = useDesktopStore((s) => s.windows);
  const activeWindowId = useDesktopStore((s) => s.activeWindowId);
  const altTabOpen = useDesktopStore((s) => s.altTabOpen);
  const setAltTabOpen = useDesktopStore((s) => s.setAltTabOpen);
  const focusWindow = useDesktopStore((s) => s.focusWindow);

  const [snapPreview, setSnapPreview] = useState<'left' | 'right' | 'top' | null>(null);

  return (
    <>
      {/* Edge Snap Translucent Preview */}
      <AnimatePresence>
        {snapPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            style={{
              top: TOP_BAR_HEIGHT + 8,
              height: `calc(100vh - ${TOP_BAR_HEIGHT + DOCK_RESERVED_HEIGHT + 16}px)`,
              left: snapPreview === 'right' ? 'calc(50% + 4px)' : 8,
              width: snapPreview === 'top' ? 'calc(100% - 16px)' : 'calc(50% - 12px)',
            }}
            className="fixed z-[90] rounded-xl bg-[#7C6CF0]/16 border border-[#9B8FFA]/45 backdrop-blur-xs pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Open Floating Windows */}
      <AnimatePresence>
        {windows.map((win) => (
          <ApplicationWindow
            key={win.id}
            win={win}
            active={win.id === activeWindowId && !win.minimized}
            onSnapPreview={setSnapPreview}
          />
        ))}
      </AnimatePresence>

      {/* Alt + Tab Window Switcher HUD */}
      <AnimatePresence>
        {altTabOpen && windows.length > 0 && (
          <div
            onClick={() => setAltTabOpen(false)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/35 backdrop-blur-xs p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.14 }}
              onClick={(e) => e.stopPropagation()}
              className="rounded-2xl bg-[#121622]/92 border border-white/15 p-4 shadow-2xl max-w-2xl w-full"
            >
              <div className="text-[11px] font-medium text-[#9299A8] mb-3 px-1">
                Active Applications
              </div>
              <div className="flex flex-wrap gap-2.5">
                {windows.map((w) => {
                  const def = DESKTOP_APP_MAP[w.appId];
                  if (!def) return null;
                  const Icon = def.icon;
                  const isActive = w.id === activeWindowId;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        focusWindow(w.id);
                        setAltTabOpen(false);
                      }}
                      className={`flex flex-col items-center gap-2 rounded-xl p-3 w-28 border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#7C6CF0]/22 border-[#9B8FFA]/55 text-white'
                          : 'bg-white/[0.03] border-white/[0.08] text-[#B8C0D4] hover:bg-white/[0.08]'
                      }`}
                    >
                      <Icon className="w-6 h-6" style={{ color: def.accentColor }} />
                      <span className="text-[11px] font-medium truncate w-full text-center">
                        {def.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
