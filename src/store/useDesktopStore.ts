import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  DEFAULT_PINNED_DOCK,
  DESKTOP_APP_MAP,
  DESKTOP_APPS,
  type DesktopAppId,
  type WallpaperId,
  WALLPAPERS,
} from '../config/desktopApps';
import { generateId } from '../utils/format';

export interface DesktopWindow {
  id: string;
  appId: DesktopAppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  snapped: 'left' | 'right' | null;
}

export interface IconGridPos {
  x: number;
  y: number;
}

export interface DesktopFolder {
  id: string;
  name: string;
  x: number;
  y: number;
  createdAt: string;
}

export type IconSizeOption = 'sm' | 'md' | 'lg';

export const GRID_STEP_X = 96;
export const GRID_STEP_Y = 98;
export const TOP_BAR_HEIGHT = 36;
export const DOCK_RESERVED_HEIGHT = 98;

function hasIconCollision(positions: IconGridPos[]): boolean {
  for (let i = 0; i < positions.length; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      const dx = Math.abs(positions[i].x - positions[j].x);
      const dy = Math.abs(positions[i].y - positions[j].y);
      if (dx < GRID_STEP_X - 14 && dy < GRID_STEP_Y - 14) {
        return true;
      }
    }
  }
  return false;
}

export function computeDefaultIconPositions(viewportW: number, viewportH: number): Record<string, IconGridPos> {
  const padX = 18;
  const padY = 14;
  const usableH = Math.max(GRID_STEP_Y * 2, viewportH - TOP_BAR_HEIGHT - DOCK_RESERVED_HEIGHT - padY * 2);
  const rowsPerCol = Math.max(2, Math.floor(usableH / GRID_STEP_Y));
  const totalCols = Math.max(2, Math.floor((viewportW - padX * 2) / GRID_STEP_X));

  const leftApps = DESKTOP_APPS.filter((a) => a.showOnDesktop && a.defaultColumnSide === 'left');
  const rightApps = DESKTOP_APPS.filter((a) => a.showOnDesktop && a.defaultColumnSide === 'right');

  const positions: Record<string, IconGridPos> = {};
  const occupied = new Set<string>();

  const colToLeftX = (col: number) => padX + col * GRID_STEP_X;
  const colToRightX = (colFromRight: number) =>
    Math.max(padX, viewportW - padX - GRID_STEP_X - colFromRight * GRID_STEP_X);

  const findNextFreeSlot = (preferRight: boolean): { x: number; y: number; key: string } => {
    for (let colStep = 0; colStep < Math.max(totalCols, 12); colStep++) {
      const col = preferRight ? Math.max(0, totalCols - 1 - colStep) : colStep;
      for (let row = 0; row < rowsPerCol; row++) {
        const key = `${col}:${row}`;
        if (!occupied.has(key)) {
          const x = preferRight ? colToRightX(colStep) : colToLeftX(col);
          const y = padY + row * GRID_STEP_Y;
          return { x, y, key };
        }
      }
    }
    return { x: padX, y: padY, key: `fallback:${occupied.size}` };
  };

  // Place left-side desktop shortcuts left-to-right
  leftApps.forEach((app, idx) => {
    const col = Math.floor(idx / rowsPerCol);
    const row = idx % rowsPerCol;
    const key = `${col}:${row}`;
    if (!occupied.has(key) && col < totalCols) {
      occupied.add(key);
      positions[app.id] = {
        x: colToLeftX(col),
        y: padY + row * GRID_STEP_Y,
      };
    } else {
      const slot = findNextFreeSlot(false);
      occupied.add(slot.key);
      positions[app.id] = { x: slot.x, y: slot.y };
    }
  });

  // Place right-side desktop shortcuts right-to-left so columns expand inward and NEVER stack
  rightApps.forEach((app, idx) => {
    const colFromRight = Math.floor(idx / rowsPerCol);
    const col = totalCols - 1 - colFromRight;
    const row = idx % rowsPerCol;
    const key = `${col}:${row}`;
    if (col >= 0 && !occupied.has(key)) {
      occupied.add(key);
      positions[app.id] = {
        x: colToRightX(colFromRight),
        y: padY + row * GRID_STEP_Y,
      };
    } else {
      const slot = findNextFreeSlot(true);
      occupied.add(slot.key);
      positions[app.id] = { x: slot.x, y: slot.y };
    }
  });

  return positions;
}

export function snapToDesktopGrid(x: number, y: number, viewportW: number, viewportH: number): IconGridPos {
  const padX = 18;
  const padY = 14;
  const maxX = Math.max(padX, viewportW - GRID_STEP_X - 10);
  const maxY = Math.max(padY, viewportH - TOP_BAR_HEIGHT - DOCK_RESERVED_HEIGHT - GRID_STEP_Y - 6);
  const clampedX = Math.max(padX, Math.min(maxX, x));
  const clampedY = Math.max(padY, Math.min(maxY, y));
  return {
    x: Math.min(maxX, Math.round((clampedX - padX) / GRID_STEP_X) * GRID_STEP_X + padX),
    y: Math.min(maxY, Math.round((clampedY - padY) / GRID_STEP_Y) * GRID_STEP_Y + padY),
  };
}

function clampWindowRect(win: DesktopWindow, vw: number, vh: number): DesktopWindow {
  const padX = 12;
  const padTop = TOP_BAR_HEIGHT + 8;
  const maxW = Math.max(360, vw - padX * 2);
  const maxH = Math.max(300, vh - padTop - DOCK_RESERVED_HEIGHT - 8);
  const width = Math.min(win.width, maxW);
  const height = Math.min(win.height, maxH);
  const x = Math.max(padX, Math.min(vw - width - padX, win.x));
  const y = Math.max(padTop, Math.min(vh - DOCK_RESERVED_HEIGHT - height - 8, win.y));
  return { ...win, width, height, x, y };
}

interface DesktopState {
  windows: DesktopWindow[];
  activeWindowId: string | null;
  zCounter: number;
  pinnedDock: DesktopAppId[];
  iconPositions: Record<string, IconGridPos>;
  customFolders: DesktopFolder[];
  selectedIconId: string | null;

  // OS UI overlays (ephemeral)
  launcherOpen: boolean;
  altTabOpen: boolean;
  locked: boolean;
  desktopRefreshTick: number;
  corePulseTick: number;

  // Preferences (persisted)
  wallpaper: WallpaperId;
  iconSize: IconSizeOption;
  dockMagnification: boolean;
  showParticles: boolean;
  reducedAnimations: boolean;

  // Window Actions
  openApp: (appId: DesktopAppId) => void;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  restoreWindow: (id: string) => void;
  toggleMaximizeWindow: (id: string) => void;
  snapWindow: (id: string, side: 'left' | 'right' | null) => void;
  moveWindow: (id: string, x: number, y: number) => void;
  resizeWindow: (id: string, width: number, height: number, x?: number, y?: number) => void;
  minimizeAll: () => void;
  showDesktopToggle: () => void;
  cycleWindows: () => void;

  // Desktop & Icon Actions
  setSelectedIconId: (id: string | null) => void;
  moveIcon: (id: string, x: number, y: number) => void;
  arrangeIcons: () => void;
  syncViewportLayout: (vw: number, vh: number) => void;
  createFolder: (x?: number, y?: number) => void;
  renameFolder: (id: string, name: string) => void;
  deleteFolder: (id: string) => void;
  togglePinDock: (appId: DesktopAppId) => void;
  refreshDesktop: () => void;
  triggerCorePulse: () => void;

  // Overlay & Prefs
  setLauncherOpen: (open: boolean) => void;
  setAltTabOpen: (open: boolean) => void;
  setLocked: (locked: boolean) => void;
  setWallpaper: (wp: WallpaperId) => void;
  cycleWallpaper: () => void;
  setIconSize: (size: IconSizeOption) => void;
  setDockMagnification: (enabled: boolean) => void;
  setShowParticles: (enabled: boolean) => void;
  setReducedAnimations: (enabled: boolean) => void;
}

export const useDesktopStore = create<DesktopState>()(
  persist(
    (set, get) => ({
      windows: [],
      activeWindowId: null,
      zCounter: 20,
      pinnedDock: DEFAULT_PINNED_DOCK,
      iconPositions: {},
      customFolders: [],
      selectedIconId: null,

      launcherOpen: false,
      altTabOpen: false,
      locked: true,
      desktopRefreshTick: 0,
      corePulseTick: 0,

      wallpaper: 'obsidian-silk',
      iconSize: 'md',
      dockMagnification: true,
      showParticles: true,
      reducedAnimations: false,

      openApp: (appId) => {
        const state = get();
        const existing = state.windows.find((w) => w.appId === appId);
        const nextZ = state.zCounter + 1;
        const vw = typeof window !== 'undefined' ? window.innerWidth : 1380;
        const vh = typeof window !== 'undefined' ? window.innerHeight : 860;

        if (existing) {
          set({
            windows: state.windows.map((w) =>
              w.id === existing.id
                ? clampWindowRect({ ...w, minimized: false, zIndex: nextZ }, vw, vh)
                : w
            ),
            activeWindowId: existing.id,
            zCounter: nextZ,
            launcherOpen: false,
            corePulseTick: state.corePulseTick + 1,
          });
          return;
        }

        const def = DESKTOP_APP_MAP[appId];
        if (!def) return;

        const padX = 16;
        const padTop = TOP_BAR_HEIGHT + 10;
        const availW = Math.max(360, vw - padX * 2);
        const availH = Math.max(300, vh - padTop - DOCK_RESERVED_HEIGHT - 12);
        const width = Math.min(def.defaultWidth, availW);
        const height = Math.min(def.defaultHeight, availH);

        // Center cleanly inside visible desktop with small bounded cascade
        const visibleCount = state.windows.filter((w) => !w.minimized).length;
        const cascadeOffset = (visibleCount % 5) * 18;
        const centeredX = Math.round((vw - width) / 2);
        const centeredY = Math.round(padTop + (availH - height) / 2);

        const win: DesktopWindow = clampWindowRect(
          {
            id: generateId(),
            appId,
            title: def.title,
            x: centeredX + cascadeOffset,
            y: centeredY + cascadeOffset,
            width,
            height,
            zIndex: nextZ,
            minimized: false,
            maximized: false,
            snapped: null,
          },
          vw,
          vh
        );

        set({
          windows: [...state.windows, win],
          activeWindowId: win.id,
          zCounter: nextZ,
          launcherOpen: false,
          corePulseTick: state.corePulseTick + 1,
        });
      },

      closeWindow: (id) =>
        set((s) => {
          const remaining = s.windows.filter((w) => w.id !== id);
          const visible = remaining.filter((w) => !w.minimized).sort((a, b) => b.zIndex - a.zIndex);
          return {
            windows: remaining,
            activeWindowId: visible[0]?.id ?? null,
          };
        }),

      focusWindow: (id) =>
        set((s) => {
          const nextZ = s.zCounter + 1;
          return {
            windows: s.windows.map((w) =>
              w.id === id ? { ...w, minimized: false, zIndex: nextZ } : w
            ),
            activeWindowId: id,
            zCounter: nextZ,
          };
        }),

      minimizeWindow: (id) =>
        set((s) => {
          const updated = s.windows.map((w) => (w.id === id ? { ...w, minimized: true } : w));
          const topVisible = updated
            .filter((w) => !w.minimized)
            .sort((a, b) => b.zIndex - a.zIndex)[0];
          return {
            windows: updated,
            activeWindowId: topVisible?.id ?? null,
          };
        }),

      restoreWindow: (id) => get().focusWindow(id),

      toggleMaximizeWindow: (id) =>
        set((s) => {
          const nextZ = s.zCounter + 1;
          return {
            windows: s.windows.map((w) =>
              w.id === id
                ? { ...w, maximized: !w.maximized, snapped: null, minimized: false, zIndex: nextZ }
                : w
            ),
            activeWindowId: id,
            zCounter: nextZ,
          };
        }),

      snapWindow: (id, side) =>
        set((s) => {
          const nextZ = s.zCounter + 1;
          return {
            windows: s.windows.map((w) =>
              w.id === id
                ? { ...w, snapped: side, maximized: false, minimized: false, zIndex: nextZ }
                : w
            ),
            activeWindowId: id,
            zCounter: nextZ,
          };
        }),

      moveWindow: (id, x, y) =>
        set((s) => ({
          windows: s.windows.map((w) =>
            w.id === id ? { ...w, x, y, maximized: false, snapped: null } : w
          ),
        })),

      resizeWindow: (id, width, height, x, y) =>
        set((s) => ({
          windows: s.windows.map((w) =>
            w.id === id
              ? {
                  ...w,
                  width: Math.max(420, width),
                  height: Math.max(320, height),
                  x: x ?? w.x,
                  y: y ?? w.y,
                  maximized: false,
                  snapped: null,
                }
              : w
          ),
        })),

      minimizeAll: () =>
        set((s) => ({
          windows: s.windows.map((w) => ({ ...w, minimized: true })),
          activeWindowId: null,
        })),

      showDesktopToggle: () => {
        const s = get();
        const anyVisible = s.windows.some((w) => !w.minimized);
        if (anyVisible) {
          s.minimizeAll();
        } else if (s.windows.length > 0) {
          const top = [...s.windows].sort((a, b) => b.zIndex - a.zIndex)[0];
          set({
            windows: s.windows.map((w) => ({ ...w, minimized: false })),
            activeWindowId: top?.id ?? null,
          });
        }
      },

      cycleWindows: () => {
        const s = get();
        if (s.windows.length === 0) return;
        const sorted = [...s.windows].sort((a, b) => b.zIndex - a.zIndex);
        const currentIdx = sorted.findIndex((w) => w.id === s.activeWindowId);
        const nextWin = sorted[(currentIdx + 1) % sorted.length] ?? sorted[0];
        if (nextWin) {
          get().focusWindow(nextWin.id);
        }
      },

      setSelectedIconId: (id) => set({ selectedIconId: id }),

      moveIcon: (id, x, y) => {
        const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
        const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
        let snapped = snapToDesktopGrid(x, y, vw, vh);
        const s = get();
        const others = [
          ...Object.entries(s.iconPositions)
            .filter(([key]) => key !== id)
            .map(([, pos]) => pos),
          ...s.customFolders.filter((f) => f.id !== id).map((f) => ({ x: f.x, y: f.y })),
        ];
        const collides = (cand: IconGridPos) =>
          others.some(
            (o) => Math.abs(o.x - cand.x) < GRID_STEP_X - 14 && Math.abs(o.y - cand.y) < GRID_STEP_Y - 14
          );
        if (collides(snapped)) {
          const padX = 18;
          const padY = 14;
          const usableH = Math.max(GRID_STEP_Y * 2, vh - TOP_BAR_HEIGHT - DOCK_RESERVED_HEIGHT - padY * 2);
          const rows = Math.max(2, Math.floor(usableH / GRID_STEP_Y));
          const cols = Math.max(2, Math.floor((vw - padX * 2) / GRID_STEP_X));
          outer: for (let c = 0; c < cols; c++) {
            for (let r = 0; r < rows; r++) {
              const cand = { x: padX + c * GRID_STEP_X, y: padY + r * GRID_STEP_Y };
              if (!collides(cand)) {
                snapped = cand;
                break outer;
              }
            }
          }
        }
        const isFolder = s.customFolders.some((f) => f.id === id);
        if (isFolder) {
          set({
            customFolders: s.customFolders.map((f) =>
              f.id === id ? { ...f, x: snapped.x, y: snapped.y } : f
            ),
          });
        } else {
          set({
            iconPositions: { ...s.iconPositions, [id]: snapped },
          });
        }
      },

      arrangeIcons: () => {
        const vw = typeof window !== 'undefined' ? window.innerWidth : 1380;
        const vh = typeof window !== 'undefined' ? window.innerHeight : 860;
        const fresh = computeDefaultIconPositions(vw, vh);
        const s = get();
        const folders = s.customFolders.map((f, idx) => ({
          ...f,
          ...snapToDesktopGrid(18 + 2 * GRID_STEP_X, 14 + idx * GRID_STEP_Y, vw, vh),
        }));
        set({ iconPositions: fresh, customFolders: folders });
      },

      syncViewportLayout: (vw, vh) => {
        const s = get();
        const maxAllowedY = Math.max(14, vh - TOP_BAR_HEIGHT - DOCK_RESERVED_HEIGHT - GRID_STEP_Y - 4);
        const maxAllowedX = Math.max(18, vw - GRID_STEP_X - 8);

        const positions = Object.values(s.iconPositions);
        const iconsNeedReflow =
          positions.length === 0 ||
          positions.some((p) => p.y > maxAllowedY || p.x > maxAllowedX || p.x < 8 || p.y < 8) ||
          hasIconCollision(positions);

        const nextIcons = iconsNeedReflow
          ? computeDefaultIconPositions(vw, vh)
          : s.iconPositions;

        const nextFolders = s.customFolders.map((f) =>
          f.y > maxAllowedY || f.x > maxAllowedX
            ? { ...f, ...snapToDesktopGrid(f.x, f.y, vw, vh) }
            : f
        );

        const nextWindows = s.windows.map((w) => clampWindowRect(w, vw, vh));

        set({
          iconPositions: nextIcons,
          customFolders: nextFolders,
          windows: nextWindows,
        });
      },

      createFolder: (x, y) => {
        const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
        const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
        const s = get();
        const count = s.customFolders.length + 1;
        const snapped = snapToDesktopGrid(
          x ?? 20 + 2 * GRID_STEP_X,
          y ?? 18 + (count - 1) * GRID_STEP_Y,
          vw,
          vh
        );
        const folder: DesktopFolder = {
          id: `folder-${generateId()}`,
          name: `Workspace Folder ${count}`,
          x: snapped.x,
          y: snapped.y,
          createdAt: new Date().toISOString().slice(0, 10),
        };
        set({ customFolders: [...s.customFolders, folder], selectedIconId: folder.id });
      },

      renameFolder: (id, name) =>
        set((s) => ({
          customFolders: s.customFolders.map((f) => (f.id === id ? { ...f, name } : f)),
        })),

      deleteFolder: (id) =>
        set((s) => ({
          customFolders: s.customFolders.filter((f) => f.id !== id),
          selectedIconId: s.selectedIconId === id ? null : s.selectedIconId,
        })),

      togglePinDock: (appId) =>
        set((s) => ({
          pinnedDock: s.pinnedDock.includes(appId)
            ? s.pinnedDock.filter((id) => id !== appId)
            : [...s.pinnedDock, appId],
        })),

      refreshDesktop: () =>
        set((s) => ({
          desktopRefreshTick: s.desktopRefreshTick + 1,
          selectedIconId: null,
          corePulseTick: s.corePulseTick + 1,
        })),

      triggerCorePulse: () => set((s) => ({ corePulseTick: s.corePulseTick + 1 })),

      setLauncherOpen: (open) => set({ launcherOpen: open }),
      setAltTabOpen: (open) => set({ altTabOpen: open }),
      setLocked: (locked) => set({ locked }),
      setWallpaper: (wallpaper) => set({ wallpaper }),
      cycleWallpaper: () => {
        const s = get();
        const idx = WALLPAPERS.findIndex((w) => w.id === s.wallpaper);
        const next = WALLPAPERS[(idx + 1) % WALLPAPERS.length];
        set({ wallpaper: next.id });
      },
      setIconSize: (iconSize) => set({ iconSize }),
      setDockMagnification: (dockMagnification) => set({ dockMagnification }),
      setShowParticles: (showParticles) => set({ showParticles }),
      setReducedAnimations: (reducedAnimations) => set({ reducedAnimations }),
    }),
    {
      name: 'nexus-os-desktop-v2',
      partialize: (state) => ({
        pinnedDock: state.pinnedDock,
        iconPositions: state.iconPositions,
        customFolders: state.customFolders,
        wallpaper: state.wallpaper,
        iconSize: state.iconSize,
        dockMagnification: state.dockMagnification,
        showParticles: state.showParticles,
        reducedAnimations: state.reducedAnimations,
      }),
    }
  )
);
