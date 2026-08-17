'use client';

import { useEffect, useRef } from 'react';
import type { WeatherState } from '@/types/weather';
import { WEATHER_THEMES } from '@/lib/weather';
import { prefersReducedMotion } from '@/lib/utils';

/**
 * Full-screen ambient particle field rendered behind all content.
 *
 * Performance contract from the design brief: a single requestAnimationFrame
 * loop, a hard ceiling of 60 particles, `pointer-events: none`, and a static
 * fallback when the user asks for reduced motion.
 */

type ParticleKind = 'pollen' | 'rain' | 'dust' | 'chaff' | 'cloud' | 'mist' | 'firefly';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  /** Phase offset so particles of a kind don't pulse in lockstep. */
  phase: number;
  drift: number;
  kind: ParticleKind;
}

const MAX_PARTICLES = 60;

interface Recipe {
  kind: ParticleKind;
  /** Share of the budget, 0–1. */
  share: number;
}

/** Which particle kinds make up each ambient state. */
const RECIPES: Record<WeatherState, Recipe[]> = {
  sunny: [{ kind: 'pollen', share: 1 }],
  rainy: [{ kind: 'rain', share: 0.85 }, { kind: 'cloud', share: 0.15 }],
  dry: [{ kind: 'dust', share: 1 }],
  harvest: [{ kind: 'chaff', share: 1 }],
  storm: [{ kind: 'cloud', share: 0.45 }, { kind: 'rain', share: 0.55 }],
  morning: [{ kind: 'mist', share: 0.7 }, { kind: 'pollen', share: 0.3 }],
};

function isNight(): boolean {
  const h = new Date().getHours();
  return h >= 21 || h < 6;
}

function makeParticle(kind: ParticleKind, w: number, h: number, seeded: boolean): Particle {
  const rand = Math.random();
  const base: Particle = {
    x: Math.random() * w,
    // Seeded particles start scattered; recycled ones enter from off-screen.
    y: seeded ? Math.random() * h : -20,
    vx: 0,
    vy: 0,
    size: 2,
    alpha: 0.5,
    phase: Math.random() * Math.PI * 2,
    drift: 0.4 + Math.random() * 0.9,
    kind,
  };

  switch (kind) {
    case 'pollen':
      return { ...base, y: seeded ? Math.random() * h : h + 10, vy: -(0.18 + rand * 0.35), vx: (Math.random() - 0.5) * 0.22, size: 1.4 + rand * 2.4, alpha: 0.35 + rand * 0.45 };
    case 'rain':
      return { ...base, vy: 6.5 + rand * 5, vx: -(1.4 + rand * 1.1), size: 9 + rand * 12, alpha: 0.25 + rand * 0.35 };
    case 'dust':
      return { ...base, y: seeded ? Math.random() * h : Math.random() * h, vx: 0.5 + rand * 1.1, vy: (Math.random() - 0.5) * 0.25, size: 1 + rand * 2, alpha: 0.2 + rand * 0.3 };
    case 'chaff':
      return { ...base, y: seeded ? Math.random() * h : -20, vy: 0.7 + rand * 1.3, vx: (Math.random() - 0.5) * 1.4, size: 2 + rand * 3.5, alpha: 0.4 + rand * 0.4 };
    case 'cloud':
      return { ...base, y: Math.random() * h * 0.42, vx: 0.16 + rand * 0.32, vy: 0, size: 90 + rand * 150, alpha: 0.06 + rand * 0.1 };
    case 'mist':
      return { ...base, y: seeded ? h - Math.random() * h * 0.45 : h + 20, vy: -(0.1 + rand * 0.22), vx: (Math.random() - 0.5) * 0.18, size: 40 + rand * 80, alpha: 0.06 + rand * 0.1 };
    case 'firefly':
    default:
      return { ...base, vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.4, size: 1.8 + rand * 2, alpha: 0.6, drift: 0.6 + Math.random() * 1.4 };
  }
}

function buildField(state: WeatherState, w: number, h: number): Particle[] {
  // Night reads as fireflies regardless of the calendar-derived state.
  const recipes: Recipe[] =
    state === 'morning' && isNight()
      ? [{ kind: 'firefly', share: 0.75 }, { kind: 'mist', share: 0.25 }]
      : RECIPES[state];

  const particles: Particle[] = [];
  for (const recipe of recipes) {
    const count = Math.round(MAX_PARTICLES * recipe.share);
    for (let i = 0; i < count; i += 1) {
      particles.push(makeParticle(recipe.kind, w, h, true));
    }
  }
  return particles.slice(0, MAX_PARTICLES);
}

interface WeatherCanvasProps {
  weatherState: WeatherState;
  /** Dial the whole field down on dense pages like the dashboard. */
  intensity?: number;
  className?: string;
}

export default function WeatherCanvas({
  weatherState,
  intensity = 1,
  className,
}: WeatherCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const frameRef = useRef<number>(0);
  const stateRef = useRef<WeatherState>(weatherState);
  const flashRef = useRef({ next: 3000, timer: 0, alpha: 0 });

  stateRef.current = weatherState;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Cap DPR at 2 — beyond that the fill cost is wasted on ambient dots.
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particlesRef.current = buildField(stateRef.current, width, height);
    };

    resize();

    // Reduced motion: paint one static frame and stop. No rAF loop at all.
    const reduced = prefersReducedMotion();
    if (reduced) {
      drawFrame(ctx, particlesRef.current, stateRef.current, width, height, intensity, 0, flashRef.current);
      return () => {};
    }

    let last = performance.now();
    let running = true;

    const loop = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - last) / 16.667, 3); // normalised to 60fps steps
      last = now;

      const state = stateRef.current;
      step(particlesRef.current, state, width, height, dt);
      updateFlash(flashRef.current, state, now, dt);
      drawFrame(ctx, particlesRef.current, state, width, height, intensity, now, flashRef.current);

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);

    // Pause off-screen: a background tab should not burn a farmer's battery.
    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(frameRef.current);
      } else if (!running) {
        running = true;
        last = performance.now();
        frameRef.current = requestAnimationFrame(loop);
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [intensity]);

  // Rebuild the field when the ambient state changes.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    particlesRef.current = buildField(weatherState, window.innerWidth, window.innerHeight);
  }, [weatherState]);

  const theme = WEATHER_THEMES[weatherState];

  return (
    <div
      aria-hidden="true"
      className={className}
      style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}
    >
      {/* Colour wash sits under the particles and shifts with the season. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: theme.overlay,
          transition: 'background 900ms ease-in-out',
        }}
      />
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0 }} />
    </div>
  );
}

/* ------------------------------- simulation ------------------------------- */

function step(
  particles: Particle[],
  state: WeatherState,
  w: number,
  h: number,
  dt: number,
): void {
  const windGust = state === 'storm' ? 2.2 : 1;

  for (let i = 0; i < particles.length; i += 1) {
    const p = particles[i];
    p.phase += 0.02 * dt * p.drift;

    switch (p.kind) {
      case 'pollen':
        p.x += (p.vx + Math.sin(p.phase) * 0.25) * dt;
        p.y += p.vy * dt;
        if (p.y < -10) particles[i] = makeParticle('pollen', w, h, false);
        break;

      case 'rain':
        p.x += p.vx * windGust * dt;
        p.y += p.vy * windGust * dt;
        if (p.y > h + 20) particles[i] = makeParticle('rain', w, h, false);
        break;

      case 'dust':
        p.x += p.vx * dt;
        p.y += (p.vy + Math.sin(p.phase) * 0.18) * dt;
        if (p.x > w + 10) { p.x = -10; p.y = Math.random() * h; }
        break;

      case 'chaff':
        // Swirl: horizontal velocity oscillates as it falls.
        p.x += (p.vx + Math.sin(p.phase * 1.6) * 0.9) * dt;
        p.y += p.vy * dt;
        if (p.y > h + 20) particles[i] = makeParticle('chaff', w, h, false);
        break;

      case 'cloud':
        p.x += p.vx * dt;
        if (p.x - p.size > w) { p.x = -p.size; p.y = Math.random() * h * 0.42; }
        break;

      case 'mist':
        p.x += (p.vx + Math.sin(p.phase * 0.7) * 0.12) * dt;
        p.y += p.vy * dt;
        if (p.y + p.size < 0) particles[i] = makeParticle('mist', w, h, false);
        break;

      case 'firefly':
        p.x += (p.vx + Math.sin(p.phase * 1.3) * 0.35) * dt;
        p.y += (p.vy + Math.cos(p.phase) * 0.28) * dt;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;
        break;

      default:
        break;
    }
  }
}

interface FlashState {
  next: number;
  timer: number;
  alpha: number;
}

/** Occasional lightning during storms — brief, never strobing. */
function updateFlash(flash: FlashState, state: WeatherState, now: number, dt: number): void {
  if (state !== 'storm') {
    flash.alpha = 0;
    return;
  }
  flash.timer += dt * 16.667;
  if (flash.timer > flash.next) {
    flash.timer = 0;
    flash.next = 5000 + Math.random() * 7000;
    flash.alpha = 0.32;
  }
  if (flash.alpha > 0) flash.alpha = Math.max(0, flash.alpha - 0.02 * dt);
}

/* --------------------------------- render --------------------------------- */

function drawFrame(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  state: WeatherState,
  w: number,
  h: number,
  intensity: number,
  now: number,
  flash: FlashState,
): void {
  ctx.clearRect(0, 0, w, h);

  if (flash.alpha > 0) {
    ctx.fillStyle = `rgba(230, 238, 248, ${flash.alpha})`;
    ctx.fillRect(0, 0, w, h);
  }

  for (const p of particles) {
    const alpha = p.alpha * intensity;
    switch (p.kind) {
      case 'pollen': {
        // Gentle twinkle keeps the field from looking like static noise.
        const twinkle = 0.75 + Math.sin(p.phase) * 0.25;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 209, 102, ${alpha * twinkle})`;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'rain': {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(74, 144, 217, ${alpha})`;
        ctx.lineWidth = 1.1;
        ctx.lineCap = 'round';
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.size * 0.22, p.y + p.size);
        ctx.stroke();
        break;
      }
      case 'dust': {
        ctx.beginPath();
        ctx.fillStyle = `rgba(200, 148, 74, ${alpha})`;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'chaff': {
        // Small rotating flecks rather than dots — reads as grain husk.
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.phase);
        ctx.fillStyle = `rgba(244, 162, 97, ${alpha})`;
        ctx.fillRect(-p.size / 2, -p.size / 6, p.size, p.size / 3);
        ctx.restore();
        break;
      }
      case 'cloud': {
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        const tint = state === 'storm' ? '44, 62, 80' : '120, 145, 170';
        grad.addColorStop(0, `rgba(${tint}, ${alpha})`);
        grad.addColorStop(1, `rgba(${tint}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'mist': {
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        grad.addColorStop(0, `rgba(232, 244, 240, ${alpha})`);
        grad.addColorStop(1, 'rgba(232, 244, 240, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'firefly': {
        const pulse = Math.max(0, Math.sin(p.phase * 0.9));
        const a = alpha * (0.15 + pulse * 0.85);
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4);
        glow.addColorStop(0, `rgba(255, 224, 130, ${a})`);
        glow.addColorStop(1, 'rgba(255, 224, 130, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 245, 200, ${a})`;
        ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      default:
        break;
    }
  }

  // Heat shimmer: horizontal bands that ripple near the ground during drought.
  if (state === 'dry' && now > 0) {
    const bands = 5;
    for (let i = 0; i < bands; i += 1) {
      const y = h * (0.62 + i * 0.07);
      const offset = Math.sin(now / 700 + i) * 6;
      ctx.beginPath();
      ctx.strokeStyle = `rgba(255, 209, 102, ${0.05 * intensity})`;
      ctx.lineWidth = 6;
      ctx.moveTo(0, y + offset);
      ctx.bezierCurveTo(w * 0.3, y - offset, w * 0.7, y + offset * 1.6, w, y - offset);
      ctx.stroke();
    }
  }
}
