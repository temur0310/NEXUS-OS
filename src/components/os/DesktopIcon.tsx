import React, { useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { IconSizeOption } from '../../store/useDesktopStore';

interface DesktopIconProps {
  id: string;
  label: string;
  icon: LucideIcon;
  accentColor: string;
  x: number;
  y: number;
  selected: boolean;
  running?: boolean;
  size: IconSizeOption;
  onSelect: () => void;
  onOpen: () => void;
  onMove: (x: number, y: number) => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export const DesktopIcon = React.memo(function DesktopIcon({
  label,
  icon: Icon,
  accentColor,
  x,
  y,
  selected,
  running,
  size,
  onSelect,
  onOpen,
  onMove,
  onContextMenu,
}: DesktopIconProps) {
  const [dragOffset, setDragOffset] = useState<{ dx: number; dy: number } | null>(null);
  const startRef = useRef<{ px: number; py: number; moved: boolean } | null>(null);

  const boxDims =
    size === 'sm'
      ? 'w-11 h-11 rounded-[12px]'
      : size === 'lg'
        ? 'w-14 h-14 rounded-[15px]'
        : 'w-12 h-12 rounded-[13px]';

  const iconDims = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-6 h-6' : 'w-[22px] h-[22px]';

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    onSelect();
    startRef.current = { px: e.clientX, py: e.clientY, moved: false };
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!startRef.current) return;
    const dx = e.clientX - startRef.current.px;
    const dy = e.clientY - startRef.current.py;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      startRef.current.moved = true;
      setDragOffset({ dx, dy });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!startRef.current) return;
    const { moved } = startRef.current;
    const finalOffset = dragOffset;
    startRef.current = null;
    setDragOffset(null);

    try {
      (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }

    if (moved && finalOffset) {
      onMove(x + finalOffset.dx, y + finalOffset.dy);
    } else if (e.button === 0) {
      // Clean single-click opens the application immediately
      onOpen();
    }
  };

  const renderX = x + (dragOffset?.dx ?? 0);
  const renderY = y + (dragOffset?.dy ?? 0);

  return (
    <div
      role="button"
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onSelect();
        onContextMenu(e);
      }}
      style={{
        transform: `translate3d(${renderX}px, ${renderY}px, 0)`,
      }}
      className={`absolute top-0 left-0 w-[86px] flex flex-col items-center gap-1.5 px-1.5 py-2 rounded-xl select-none cursor-pointer group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8D7FF5] ${
        dragOffset ? 'z-20 opacity-90' : 'z-[4] transition-[background-color,border-color] duration-150'
      } ${
        selected
          ? 'bg-[#7C6CF0]/22 border border-[#9689F7]/45'
          : 'border border-transparent hover:bg-white/[0.06] hover:border-white/[0.08]'
      }`}
    >
      {/* Glass Squircle Shortcut Tile */}
      <div
        className={`relative ${boxDims} flex items-center justify-center bg-[#141925]/88 border border-white/[0.12] shadow-[0_6px_16px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.12)] transition-transform duration-150 group-hover:scale-[1.06] group-active:scale-[0.96]`}
        style={{
          backgroundImage: `linear-gradient(155deg, ${accentColor}26 0%, rgba(20, 25, 37, 0.92) 68%)`,
        }}
      >
        <Icon className={iconDims} style={{ color: accentColor }} strokeWidth={1.85} />
        {running && (
          <span
            aria-hidden="true"
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3.5 h-[2px] rounded-full bg-[#9D90FA]"
          />
        )}
      </div>

      {/* Shortcut Label */}
      <span className="text-[11px] font-medium leading-tight text-center text-[#EEF1F8] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] line-clamp-2 w-full">
        {label}
      </span>
    </div>
  );
});
