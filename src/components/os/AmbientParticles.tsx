import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { useDesktopStore } from '../../store/useDesktopStore';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  hue: 'violet' | 'slate';
}

export function AmbientParticles() {
  const showParticles = useDesktopStore((s) => s.showParticles);
  const reducedAnimations = useDesktopStore((s) => s.reducedAnimations);
  const hasMaximizedWindow = useDesktopStore((s) =>
    s.windows.some((w) => !w.minimized && w.maximized)
  );
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!showParticles || reducedAnimations || prefersReduced || hasMaximizedWindow) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastFrame = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(24, Math.max(14, Math.floor((width * height) / 60000)));
    const particles: Particle[] = Array.from({ length: count }).map((_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.09 - Math.random() * 0.18,
      r: 0.9 + Math.random() * 1.3,
      alpha: 0.14 + Math.random() * 0.25,
      hue: i % 3 === 0 ? 'violet' : 'slate',
    }));

    const render = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }
      // 30fps throttle for ultra-lightweight ambient drift
      if (now - lastFrame >= 33) {
        lastFrame = now;
        ctx.clearRect(0, 0, width, height);
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -10) p.y = height + 10;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle =
            p.hue === 'violet'
              ? `rgba(148, 134, 248, ${p.alpha})`
              : `rgba(216, 224, 240, ${p.alpha * 0.68})`;
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [showParticles, reducedAnimations, prefersReduced, hasMaximizedWindow]);

  if (!showParticles || reducedAnimations || prefersReduced || hasMaximizedWindow) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[1]"
    />
  );
}
