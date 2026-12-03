import React, { useEffect, useRef } from 'react';

export interface GradientASCIIProps {
  colors?: string[];
  shape?: 'eclipse' | 'radial' | 'linear';
  characters?: string;
  cellSize?: number;
  density?: number;
  glyphOpacity?: number;
  glow?: number;
  depthOfField?: number;
  flicker?: number;
  softness?: number;
  scale?: number;
  flow?: number;
  speed?: number;
  gradientOpacity?: number;
  grain?: number;
  variation?: number;
  mouseInteraction?: boolean;
  scrambleRadius?: number;
  clickEffect?: 'wave' | 'none';
  intro?: boolean;
  lightMode?: boolean;
  className?: string;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerpColor(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): string {
  const r = Math.round(c1[0] + (c2[0] - c1[0]) * t);
  const g = Math.round(c1[1] + (c2[1] - c1[1]) * t);
  const b = Math.round(c1[2] + (c2[2] - c1[2]) * t);
  return `rgb(${r},${g},${b})`;
}

/**
 * Lightweight, throttled Canvas2D ASCII eclipse background.
 * Designed to stay smooth on mobile, tablet, and desktop without heavy CPU/GPU load.
 */
export const GradientASCII: React.FC<GradientASCIIProps> = ({
  colors = ['#78350f', '#f59e0b', '#fffbeb'],
  characters = ' =+xX0S8#@',
  cellSize = 12,
  density = 0.8,
  glyphOpacity = 0.85,
  flicker = 0.2,
  softness = 0.5,
  flow = 0.5,
  speed = 1,
  gradientOpacity = 0.9,
  mouseInteraction = true,
  scrambleRadius = 0.1,
  clickEffect = 'wave',
  lightMode = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const waveRef = useRef<{ x: number; y: number; start: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const rgbStops = colors.map(hexToRgb);
    const chars = characters.length > 0 ? characters : ' =+xX0S8#@';

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let animId = 0;
    let lastFrameTime = 0;
    const targetFps = 24; // Smooth & very light on CPU/battery
    const frameInterval = 1000 / targetFps;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Slightly larger effective cell on small screens to keep it ultra-fast
      const effectiveCell = width < 640 ? Math.max(cellSize, 14) : cellSize;
      cols = Math.ceil(width / effectiveCell);
      rows = Math.ceil(height / effectiveCell);
    };

    resize();
    window.addEventListener('resize', resize);

    const handleMouseMove = (e: MouseEvent) => {
      if (!mouseInteraction) return;
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    const handleClick = (e: MouseEvent) => {
      if (clickEffect !== 'wave') return;
      const rect = canvas.getBoundingClientRect();
      waveRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        start: performance.now(),
      };
    };

    if (mouseInteraction) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      window.addEventListener('mouseleave', handleMouseLeave);
    }
    if (clickEffect === 'wave') {
      window.addEventListener('click', handleClick, { passive: true });
    }

    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      if (now - lastFrameTime < frameInterval && !prefersReducedMotion) return;
      lastFrameTime = now;

      const t = prefersReducedMotion ? 0 : (now * 0.001 * speed * (0.5 + flow * 0.5));
      ctx.clearRect(0, 0, width, height);

      const effectiveCell = width < 640 ? Math.max(cellSize, 14) : cellSize;
      ctx.font = `${Math.max(10, effectiveCell - 1)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const cx = width * 0.5;
      const cy = height * 0.42;
      const maxR = Math.min(width, height) * 0.45;
      const scramblePx = Math.max(width, height) * scrambleRadius;

      const activeWave = waveRef.current;
      const waveAge = activeWave ? (now - activeWave.start) * 0.001 : 999;
      if (waveAge > 1.8) waveRef.current = null;

      for (let r = 0; r < rows; r++) {
        const y = r * effectiveCell + effectiveCell * 0.5;
        for (let c = 0; c < cols; c++) {
          const x = c * effectiveCell + effectiveCell * 0.5;

          // Deterministic pseudo-random per cell
          const seed = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
          const rand = seed - Math.floor(seed);
          if (rand > density) continue;

          // Eclipse ring + soft radial falloff
          const dx = x - cx;
          const dy = y - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const normDist = dist / (maxR || 1);

          // Eclipse ring peaks around normDist ~ 0.72
          const ring = Math.exp(-Math.pow((normDist - 0.72) / (0.28 + softness * 0.35), 2));
          const wave = Math.sin(c * 0.15 + r * 0.12 - t * 1.4) * 0.5 + 0.5;
          let intensity = ring * (0.65 + 0.35 * wave);

          // Click wave ripple
          if (activeWave && waveAge < 1.8) {
            const wdx = x - activeWave.x;
            const wdy = y - activeWave.y;
            const wdist = Math.sqrt(wdx * wdx + wdy * wdy);
            const ripple = Math.exp(-Math.pow((wdist - waveAge * 420) / 70, 2));
            intensity = Math.min(1, intensity + ripple * (1 - waveAge / 1.8) * 0.7);
          }

          if (intensity < 0.06) continue;

          // Pick color along gradient stops
          const colorT = Math.min(1, Math.max(0, intensity));
          const stopPos = colorT * (rgbStops.length - 1);
          const idx = Math.min(rgbStops.length - 2, Math.floor(stopPos));
          const localT = stopPos - idx;
          const color = lerpColor(rgbStops[idx], rgbStops[idx + 1], localT);

          // Character selection + mouse scramble
          let charIdx = Math.min(chars.length - 1, Math.floor(intensity * chars.length));
          if (mouseRef.current.active) {
            const mdx = x - mouseRef.current.x;
            const mdy = y - mouseRef.current.y;
            if (mdx * mdx + mdy * mdy < scramblePx * scramblePx) {
              charIdx = Math.floor(((rand * 10 + t * 8) % 1) * chars.length);
            }
          } else if (flicker > 0 && rand < flicker * 0.25) {
            charIdx = Math.max(0, charIdx - (Math.floor(t * 6 + rand * 10) % 2));
          }

          ctx.globalAlpha = Math.min(1, intensity * glyphOpacity * gradientOpacity);
          ctx.fillStyle = lightMode ? '#78350f' : color;
          ctx.fillText(chars[charIdx] || '+', x, y);
        }
      }
      ctx.globalAlpha = 1;
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('click', handleClick);
    };
  }, [
    colors,
    characters,
    cellSize,
    density,
    glyphOpacity,
    flicker,
    softness,
    flow,
    speed,
    gradientOpacity,
    mouseInteraction,
    scrambleRadius,
    clickEffect,
    lightMode,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
};

export default GradientASCII;
