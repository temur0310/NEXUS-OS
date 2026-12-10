import React from 'react';
import { Columns2, Maximize2, Minimize2, Minus, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useI18n } from '../../i18n/translations';

interface WindowTitleBarProps {
  title: string;
  icon: LucideIcon;
  accentColor: string;
  active: boolean;
  maximized: boolean;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onDoubleClick: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onSnapLeft: () => void;
  onSnapRight: () => void;
  onClose: () => void;
}

export function WindowTitleBar({
  title,
  icon: Icon,
  accentColor,
  active,
  maximized,
  onPointerDown,
  onDoubleClick,
  onMinimize,
  onToggleMaximize,
  onSnapLeft,
  onSnapRight,
  onClose,
}: WindowTitleBarProps) {
  const { t } = useI18n();

  return (
    <div
      onPointerDown={onPointerDown}
      onDoubleClick={onDoubleClick}
      className={`h-10 px-3 flex items-center justify-between gap-3 border-b select-none shrink-0 cursor-grab active:cursor-grabbing transition-colors ${
        active
          ? 'bg-[var(--os-window-header)] border-[var(--border-strong)]'
          : 'bg-[var(--os-window-header)]/80 border-[var(--border-subtle)]'
      }`}
    >
      {/* Left: App Icon + Window Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${accentColor}24` }}
        >
          <Icon className="w-3.5 h-3.5" style={{ color: accentColor }} />
        </div>
        <span
          className={`font-display text-xs font-semibold tracking-tight truncate ${
            active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
          }`}
        >
          {title}
        </span>
      </div>

      {/* Right: Window Snap + Min/Max/Close Controls */}
      <div
        className="flex items-center gap-1 shrink-0"
        onPointerDown={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onSnapLeft}
          title="Snap Left"
          aria-label="Snap window left"
          className="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
        >
          <Columns2 className="w-3 h-3" />
        </button>
        <button
          type="button"
          onClick={onSnapRight}
          title="Snap Right"
          aria-label="Snap window right"
          className="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer rotate-180"
        >
          <Columns2 className="w-3 h-3" />
        </button>
        <div className="hidden sm:block w-px h-3.5 bg-[var(--border-subtle)] mx-0.5" />
        <button
          type="button"
          onClick={onMinimize}
          title={t.minimize}
          aria-label={t.minimize}
          className="inline-flex items-center justify-center w-7 h-6 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onToggleMaximize}
          title={maximized ? t.restore : t.maximize}
          aria-label={maximized ? t.restore : t.maximize}
          className="inline-flex items-center justify-center w-7 h-6 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
        >
          {maximized ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
        </button>
        <button
          type="button"
          onClick={onClose}
          title={t.close}
          aria-label={t.close}
          className="inline-flex items-center justify-center w-7 h-6 rounded-md text-[var(--text-secondary)] hover:text-white hover:bg-rose-600/85 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
