import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { DESKTOP_APP_MAP } from '../../config/desktopApps';
import {
  DOCK_RESERVED_HEIGHT,
  TOP_BAR_HEIGHT,
  type DesktopWindow,
  useDesktopStore,
} from '../../store/useDesktopStore';
import { useI18n } from '../../i18n/translations';
import { WindowTitleBar } from './WindowTitleBar';
import { AppContentRenderer } from './AppContentRenderer';

interface ApplicationWindowProps {
  win: DesktopWindow;
  active: boolean;
  onSnapPreview: (zone: 'left' | 'right' | 'top' | null) => void;
}

export const ApplicationWindow = React.memo(function ApplicationWindow({
  win,
  active,
  onSnapPreview,
}: ApplicationWindowProps) {
  const focusWindow = useDesktopStore((s) => s.focusWindow);
  const closeWindow = useDesktopStore((s) => s.closeWindow);
  const minimizeWindow = useDesktopStore((s) => s.minimizeWindow);
  const toggleMaximizeWindow = useDesktopStore((s) => s.toggleMaximizeWindow);
  const snapWindow = useDesktopStore((s) => s.snapWindow);
  const moveWindow = useDesktopStore((s) => s.moveWindow);
  const resizeWindow = useDesktopStore((s) => s.resizeWindow);
  const reducedAnimations = useDesktopStore((s) => s.reducedAnimations);
  const { appName } = useI18n();

  const [vp, setVp] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  useEffect(() => {
    const onResize = () => {
      setVp({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const windowElRef = useRef<HTMLElement>(null);
  const appDef = DESKTOP_APP_MAP[win.appId];

  if (!appDef) return null;

  const localizedTitle = appName(win.appId).title;
  const vw = vp.w;
  const vh = vp.h;
  const maxW = Math.max(320, vw - 16);
  const usableH = Math.max(320, vh - TOP_BAR_HEIGHT - DOCK_RESERVED_HEIGHT);
  const maxH = Math.max(300, usableH - 8);

  const clampedNormalW = Math.min(Math.max(Math.min(420, maxW), win.width), maxW);
  const clampedNormalH = Math.min(Math.max(Math.min(320, maxH), win.height), maxH);
  const clampedNormalX = Math.max(8, Math.min(win.x, vw - clampedNormalW - 8));
  const clampedNormalY = Math.max(
    TOP_BAR_HEIGHT + 6,
    Math.min(win.y, vh - DOCK_RESERVED_HEIGHT - clampedNormalH - 4)
  );

  const computedRect = win.maximized
    ? { x: 8, y: TOP_BAR_HEIGHT + 6, width: maxW, height: maxH }
    : win.snapped === 'left'
      ? { x: 8, y: TOP_BAR_HEIGHT + 6, width: Math.floor((vw - 24) / 2), height: maxH }
      : win.snapped === 'right'
        ? {
            x: Math.floor((vw - 24) / 2) + 16,
            y: TOP_BAR_HEIGHT + 6,
            width: Math.floor((vw - 24) / 2),
            height: maxH,
          }
        : {
            x: clampedNormalX,
            y: clampedNormalY,
            width: clampedNormalW,
            height: clampedNormalH,
          };

  // Zero-rerender GPU-accelerated title bar dragging; commits to store once on pointerup
  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    focusWindow(win.id);

    const el = windowElRef.current;
    if (!el) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const baseX = computedRect.x;
    const baseY = computedRect.y;
    const isConstrained = win.maximized || Boolean(win.snapped);
    const restoredOriginX = isConstrained
      ? Math.max(8, Math.min(e.clientX - clampedNormalW / 2, window.innerWidth - clampedNormalW - 8))
      : baseX;
    const restoredOriginY = isConstrained ? TOP_BAR_HEIGHT + 10 : baseY;

    let lastDx = 0;
    let lastDy = 0;
    let dragged = false;
    let lastSnap: 'left' | 'right' | 'top' | null = null;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!dragged && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
      dragged = true;

      if (isConstrained) {
        el.style.width = `${clampedNormalW}px`;
        el.style.height = `${clampedNormalH}px`;
        el.style.left = `${restoredOriginX}px`;
        el.style.top = `${restoredOriginY}px`;
      }

      const originY = isConstrained ? restoredOriginY : baseY;
      const minDy = TOP_BAR_HEIGHT + 4 - originY;
      lastDx = dx;
      lastDy = Math.max(minDy, dy);
      el.style.transform = `translate3d(${lastDx}px, ${lastDy}px, 0)`;

      const nextSnap: 'left' | 'right' | 'top' | null =
        ev.clientX <= 18
          ? 'left'
          : ev.clientX >= window.innerWidth - 18
            ? 'right'
            : ev.clientY <= TOP_BAR_HEIGHT + 10
              ? 'top'
              : null;

      if (nextSnap !== lastSnap) {
        lastSnap = nextSnap;
        onSnapPreview(nextSnap);
      }
    };

    const onUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (lastSnap) onSnapPreview(null);

      el.style.transform = '';

      if (!dragged) return;

      if (ev.clientX <= 18) {
        snapWindow(win.id, 'left');
      } else if (ev.clientX >= window.innerWidth - 18) {
        snapWindow(win.id, 'right');
      } else if (ev.clientY <= TOP_BAR_HEIGHT + 10) {
        toggleMaximizeWindow(win.id);
      } else {
        const curW = isConstrained ? clampedNormalW : computedRect.width;
        const curH = isConstrained ? clampedNormalH : computedRect.height;
        const rawX = (isConstrained ? restoredOriginX : baseX) + lastDx;
        const rawY = (isConstrained ? restoredOriginY : baseY) + lastDy;
        const finalX = Math.max(8, Math.min(rawX, window.innerWidth - curW - 8));
        const finalY = Math.max(
          TOP_BAR_HEIGHT + 4,
          Math.min(rawY, window.innerHeight - DOCK_RESERVED_HEIGHT - Math.min(curH, 120))
        );
        moveWindow(win.id, finalX, finalY);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Zero-rerender direct DOM resize; commits dimensions once on pointerup
  const startResize =
    (edge: 'e' | 's' | 'se' | 'w' | 'sw') => (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      focusWindow(win.id);

      const el = windowElRef.current;
      if (!el) return;

      const startX = e.clientX;
      const startY = e.clientY;
      const originX = computedRect.x;
      const originY = computedRect.y;
      const originW = computedRect.width;
      const originH = computedRect.height;
      const minW = Math.min(420, window.innerWidth - 24);
      const maxWinW = Math.max(minW, window.innerWidth - 16);
      const maxWinH = Math.max(320, window.innerHeight - TOP_BAR_HEIGHT - DOCK_RESERVED_HEIGHT - 8);

      let finalW = originW;
      let finalH = originH;
      let finalX = originX;

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;

        finalW = originW;
        finalH = originH;
        finalX = originX;

        if (edge === 'e' || edge === 'se') {
          finalW = Math.min(maxWinW - (originX - 8), Math.max(minW, originW + dx));
        }
        if (edge === 's' || edge === 'se' || edge === 'sw') {
          finalH = Math.min(maxWinH, Math.max(320, originH + dy));
        }
        if (edge === 'w' || edge === 'sw') {
          const maxLeftGrow = originX - 8;
          const proposedW = Math.min(originW + maxLeftGrow, Math.max(minW, originW - dx));
          finalX = originX + (originW - proposedW);
          finalW = proposedW;
        }

        el.style.width = `${finalW}px`;
        el.style.height = `${finalH}px`;
        el.style.left = `${finalX}px`;
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        resizeWindow(win.id, finalW, finalH, finalX, originY);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    };

  return (
    <motion.section
      ref={windowElRef}
      aria-label={localizedTitle}
      onPointerDown={() => {
        if (!active) focusWindow(win.id);
      }}
      initial={reducedAnimations ? { opacity: 1 } : { opacity: 0, scale: 0.95, y: 12 }}
      animate={{
        opacity: win.minimized ? 0 : 1,
        scale: win.minimized ? 0.88 : 1,
        y: win.minimized ? 30 : 0,
      }}
      exit={reducedAnimations ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
      transition={{ duration: reducedAnimations ? 0.05 : 0.16, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed',
        left: computedRect.x,
        top: computedRect.y,
        width: computedRect.width,
        height: computedRect.height,
        zIndex: win.zIndex,
        pointerEvents: win.minimized ? 'none' : 'auto',
        willChange: 'transform',
      }}
      className={`flex flex-col rounded-[12px] overflow-hidden bg-[var(--os-window-bg)] border transition-[box-shadow,border-color] duration-150 ${
        active
          ? 'border-[#8D7FF5]/45 shadow-[0_20px_54px_rgba(0,0,0,0.65),0_0_0_1px_rgba(124,108,240,0.2)]'
          : 'border-[var(--os-border)] shadow-[0_12px_32px_rgba(0,0,0,0.42)]'
      }`}
    >
      <WindowTitleBar
        title={localizedTitle}
        icon={appDef.icon}
        accentColor={appDef.accentColor}
        active={active}
        maximized={win.maximized}
        onPointerDown={startDrag}
        onDoubleClick={() => toggleMaximizeWindow(win.id)}
        onMinimize={() => minimizeWindow(win.id)}
        onToggleMaximize={() => toggleMaximizeWindow(win.id)}
        onSnapLeft={() => snapWindow(win.id, win.snapped === 'left' ? null : 'left')}
        onSnapRight={() => snapWindow(win.id, win.snapped === 'right' ? null : 'right')}
        onClose={() => closeWindow(win.id)}
      />

      {/* Scrollable Application Viewport */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 bg-[var(--bg-main)] select-text min-w-0">
        <AppContentRenderer appId={win.appId} />
      </div>

      {/* Resize Handles */}
      {!win.maximized && (
        <>
          <div
            onPointerDown={startResize('e')}
            className="absolute top-10 right-0 bottom-3 w-1.5 cursor-ew-resize"
          />
          <div
            onPointerDown={startResize('w')}
            className="absolute top-10 left-0 bottom-3 w-1.5 cursor-ew-resize"
          />
          <div
            onPointerDown={startResize('s')}
            className="absolute bottom-0 left-3 right-3 h-1.5 cursor-ns-resize"
          />
          <div
            onPointerDown={startResize('se')}
            className="absolute bottom-0 right-0 w-3.5 h-3.5 cursor-nwse-resize"
          />
          <div
            onPointerDown={startResize('sw')}
            className="absolute bottom-0 left-0 w-3.5 h-3.5 cursor-nesw-resize"
          />
        </>
      )}
    </motion.section>
  );
});
