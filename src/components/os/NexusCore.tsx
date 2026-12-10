import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useDesktopStore } from '../../store/useDesktopStore';

interface OrbitParticle {
  angle: number;
  speed: number;
  radiusX: number;
  radiusY: number;
  tilt: number;
  size: number;
  alpha: number;
}

export function NexusCore({ compact = false }: { compact?: boolean }) {
  const corePulseTick = useDesktopStore((s) => s.corePulseTick);
  const reducedAnimations = useDesktopStore((s) => s.reducedAnimations);
  const setLauncherOpen = useDesktopStore((s) => s.setLauncherOpen);
  const triggerCorePulse = useDesktopStore((s) => s.triggerCorePulse);
  const hasVisibleWindow = useDesktopStore((s) => s.windows.some((w) => !w.minimized));
  const hasMaximizedWindow = useDesktopStore((s) =>
    s.windows.some((w) => !w.minimized && w.maximized)
  );
  const prefersReduced = useReducedMotion();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const pulseEnergyRef = useRef(0);
  const hoveredRef = useRef(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    if (corePulseTick > 0) {
      pulseEnergyRef.current = 1;
    }
  }, [corePulseTick]);

  // Subtle mouse tracking (disabled when obscured by maximized window)
  useEffect(() => {
    if (compact || reducedAnimations || prefersReduced || hasMaximizedWindow) return;
    const onMove = (e: MouseEvent) => {
      mouseRef.current.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [compact, reducedAnimations, prefersReduced, hasMaximizedWindow]);

  // Fused Core + Embedded NEXUS Wordmark Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = compact ? 188 : 340;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const baseRadius = compact ? 44 : 80;

    const particleCount = compact ? 14 : 22;
    const particles: OrbitParticle[] = Array.from({ length: particleCount }).map((_, i) => {
      const band = i % 3;
      return {
        angle: (Math.PI * 2 * i) / particleCount,
        speed: (band === 0 ? 0.007 : band === 1 ? -0.0052 : 0.004) * (0.85 + (i % 4) * 0.08),
        radiusX: baseRadius * (1.34 + band * 0.27),
        radiusY: baseRadius * (0.46 + band * 0.14),
        tilt: band === 0 ? -0.32 : band === 1 ? 0.48 : -0.78,
        size: 1.1 + (i % 3) * 0.5,
        alpha: 0.34 + (i % 4) * 0.14,
      };
    });

    let rafId = 0;
    let lastFrame = 0;
    let time = 0;
    const isStatic = reducedAnimations || prefersReduced;

    const drawFrame = () => {
      mouseRef.current.x += (mouseRef.current.tx - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.ty - mouseRef.current.y) * 0.05;

      if (pulseEnergyRef.current > 0.006) {
        pulseEnergyRef.current *= 0.93;
      } else {
        pulseEnergyRef.current = 0;
      }

      const energy = pulseEnergyRef.current;
      const hoverBoost = hoveredRef.current ? 0.14 : 0;
      const ox = mouseRef.current.x * (compact ? 0 : 7);
      const oy = mouseRef.current.y * (compact ? 0 : 7);
      const centerX = cx + ox;
      const centerY = cy + oy;
      const breathe = isStatic ? 1 : 1 + Math.sin(time * 1.45) * 0.025 + energy * 0.055;
      const R = baseRadius * breathe;

      ctx.clearRect(0, 0, size, size);

      // 1. Soft atmospheric outer halo
      const halo = ctx.createRadialGradient(centerX, centerY, R * 0.18, centerX, centerY, R * 2.05);
      halo.addColorStop(0, `rgba(128, 112, 244, ${0.24 + energy * 0.2 + hoverBoost * 0.4})`);
      halo.addColorStop(0.45, `rgba(94, 120, 232, ${0.09 + energy * 0.1})`);
      halo.addColorStop(1, 'rgba(12, 14, 22, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(centerX, centerY, R * 2.05, 0, Math.PI * 2);
      ctx.fill();

      // 2. Reactive app-launch energy ripple
      if (energy > 0.02) {
        const waveR = R * (1.06 + (1 - energy) * 1.15);
        ctx.beginPath();
        ctx.arc(centerX, centerY, waveR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(166, 154, 255, ${energy * 0.52})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // 3. Three tilted orbital rings
      const orbits = [
        { rx: R * 1.36, ry: R * 0.45, rot: -0.32 + mouseRef.current.x * 0.07, a: 0.26 },
        { rx: R * 1.64, ry: R * 0.6, rot: 0.48 - mouseRef.current.y * 0.07, a: 0.2 },
        { rx: R * 1.9, ry: R * 0.72, rot: -0.78 + mouseRef.current.x * 0.04, a: 0.13 },
      ];

      for (let idx = 0; idx < orbits.length; idx++) {
        const o = orbits[idx];
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(o.rot + (isStatic ? 0 : Math.sin(time * 0.35 + idx) * 0.05));
        ctx.beginPath();
        ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(166, 156, 252, ${o.a + energy * 0.16 + hoverBoost * 0.3})`;
        ctx.lineWidth = idx === 0 ? 1.1 : 0.8;
        ctx.stroke();
        ctx.restore();
      }

      // 4. Dimensional Energy Sphere with NEXUS fused INSIDE it
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, R, 0, Math.PI * 2);
      ctx.clip();

      // Deep core interior plasma gradient
      const sphereGrad = ctx.createRadialGradient(
        centerX - R * 0.28,
        centerY - R * 0.32,
        R * 0.08,
        centerX,
        centerY,
        R * 1.05
      );
      sphereGrad.addColorStop(0, 'rgba(176, 166, 255, 0.52)');
      sphereGrad.addColorStop(0.34, 'rgba(110, 96, 224, 0.36)');
      sphereGrad.addColorStop(0.74, 'rgba(22, 26, 46, 0.86)');
      sphereGrad.addColorStop(1, 'rgba(9, 11, 20, 0.97)');
      ctx.fillStyle = sphereGrad;
      ctx.fillRect(centerX - R, centerY - R, R * 2, R * 2);

      // Dynamic internal meridian geometry behind the text
      for (let m = 0; m < 4; m++) {
        const phase = time * 0.6 + (m * Math.PI) / 4;
        const ellipseW = Math.abs(Math.cos(phase)) * R;
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, Math.max(2, ellipseW), R * 0.98, 0.24, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(176, 168, 255, ${0.13 + energy * 0.12})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Inner luminous energy core glow behind letters
      const textBackGlow = ctx.createRadialGradient(centerX, centerY, 2, centerX, centerY, R * 0.72);
      textBackGlow.addColorStop(0, `rgba(164, 152, 255, ${0.34 + energy * 0.28 + hoverBoost * 0.4})`);
      textBackGlow.addColorStop(1, 'rgba(124, 108, 240, 0)');
      ctx.fillStyle = textBackGlow;
      ctx.fillRect(centerX - R, centerY - R, R * 2, R * 2);

      // FUSED NEXUS TYPOGRAPHY embedded inside the energy sphere
      const fontSize = compact ? 13 : 20;
      const letterSpacing = compact ? 4.2 : 7.5;
      const word = 'NEXUS';
      ctx.save();
      ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const textGrad = ctx.createLinearGradient(
        centerX - R * 0.55,
        centerY - fontSize * 0.5,
        centerX + R * 0.55,
        centerY + fontSize * 0.5
      );
      textGrad.addColorStop(0, 'rgba(220, 216, 255, 0.78)');
      textGrad.addColorStop(0.5, `rgba(250, 251, 255, ${0.95 + energy * 0.05})`);
      textGrad.addColorStop(1, 'rgba(182, 174, 252, 0.82)');

      ctx.fillStyle = textGrad;
      ctx.shadowColor = `rgba(146, 132, 255, ${0.75 + energy * 0.25})`;
      ctx.shadowBlur = compact ? 10 : 18;

      // Render spaced letters centered seamlessly inside the sphere
      const totalWidth =
        word.split('').reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) +
        letterSpacing * (word.length - 1);
      let cursorX = centerX - totalWidth / 2;
      for (const ch of word) {
        const w = ctx.measureText(ch).width;
        ctx.fillText(ch, cursorX + w / 2, centerY + 1);
        cursorX += w + letterSpacing;
      }
      ctx.restore();

      // Translucent harmonic wave passing OVER the fused text for genuine depth integration
      ctx.beginPath();
      for (let x = -R; x <= R; x += 5) {
        const norm = x / R;
        const y =
          Math.sin(norm * 3.3 + time * 1.9) * R * 0.16 * (1 - norm * norm * 0.5) +
          Math.cos(norm * 2.0 - time * 1.2) * R * 0.07;
        if (x === -R) ctx.moveTo(centerX + x, centerY + y);
        else ctx.lineTo(centerX + x, centerY + y);
      }
      ctx.strokeStyle = `rgba(220, 216, 255, ${0.26 + energy * 0.22})`;
      ctx.lineWidth = 1.15;
      ctx.stroke();

      // Subtle curved glass sheen over top-left quadrant of the sphere (fusing text inside glass)
      const sheen = ctx.createRadialGradient(
        centerX - R * 0.38,
        centerY - R * 0.42,
        R * 0.05,
        centerX - R * 0.2,
        centerY - R * 0.2,
        R * 0.85
      );
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
      sheen.addColorStop(0.55, 'rgba(196, 188, 255, 0.04)');
      sheen.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(centerX - R, centerY - R, R * 2, R * 2);

      ctx.restore();

      // Crisp specular rim on sphere
      ctx.beginPath();
      ctx.arc(centerX, centerY, R, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(198, 192, 255, ${0.38 + energy * 0.28 + hoverBoost * 0.3})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // 5. Orbiting Micro-Particles
      for (const p of particles) {
        if (!isStatic) p.angle += p.speed * (1 + energy * 2);
        const px = Math.cos(p.angle) * p.radiusX;
        const py = Math.sin(p.angle) * p.radiusY;
        const cosT = Math.cos(p.tilt);
        const sinT = Math.sin(p.tilt);
        const rx = px * cosT - py * sinT;
        const ry = px * sinT + py * cosT;
        const depthBoost = (Math.sin(p.angle) + 1) * 0.5;

        ctx.beginPath();
        ctx.arc(centerX + rx, centerY + ry, p.size * (0.7 + depthBoost * 0.45), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(218, 214, 255, ${p.alpha * (0.45 + depthBoost * 0.55)})`;
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      if (document.hidden || hasMaximizedWindow) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      // Smooth 45fps cap cuts GPU load while staying silky smooth
      if (now - lastFrame >= 22) {
        lastFrame = now;
        time += 0.016;
        drawFrame();
      }
      rafId = requestAnimationFrame(tick);
    };

    drawFrame();
    if (!isStatic) {
      rafId = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(rafId);
  }, [compact, reducedAnimations, prefersReduced, hasMaximizedWindow]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{
        opacity: hasVisibleWindow && !compact ? 0.3 : 1,
        scale: hovered ? 1.02 : 1,
      }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center justify-center select-none pointer-events-none"
    >
      <button
        type="button"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => {
          triggerCorePulse();
          setLauncherOpen(true);
        }}
        aria-label="Open NEXUS OS Application Launcher"
        className="relative flex items-center justify-center pointer-events-auto cursor-pointer group focus-visible:outline-none rounded-full"
      >
        <canvas ref={canvasRef} className="block" />

        {/* Subtle Outer Reticle Ring */}
        <svg
          viewBox="0 0 360 360"
          className={`absolute inset-0 m-auto pointer-events-none ${
            compact ? 'w-[188px] h-[188px]' : 'w-[340px] h-[340px]'
          }`}
          aria-hidden="true"
        >
          <g className={hasMaximizedWindow ? '' : 'nexus-orbit-slow origin-center'}>
            <circle
              cx="180"
              cy="180"
              r="148"
              fill="none"
              stroke="rgba(162, 152, 248, 0.15)"
              strokeWidth="0.75"
              strokeDasharray="18 14 4 14"
            />
          </g>
        </svg>
      </button>

      {!compact && (
        <p className="mt-0.5 text-xs tracking-[0.22em] text-[#B8C0D4]/72 font-medium pointer-events-none">
          Your World. Your Control.
        </p>
      )}
    </motion.div>
  );
}
