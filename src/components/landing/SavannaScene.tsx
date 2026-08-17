'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * The landing hero backdrop: a layered savanna horizon with a baobab on the
 * right, a crop field on the left, and a sun tracking a slow 60s arc overhead.
 * Pure SVG + CSS so it costs nothing on a 2G connection.
 */
export default function SavannaScene({ className }: { className?: string }) {
  const reduce = useReducedMotion();

  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden="true">
      {/* Sky gradient. */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#FFF3DC] via-[#FDE8C8] to-[#F7E3C4]" />

      {/* Sun on its arc — 60s loop, as specified. */}
      <div className={cn('absolute left-0 top-[14%] h-24 w-24', !reduce && 'animate-sun-arc')}>
        <div className="relative h-full w-full">
          <div className="absolute inset-0 rounded-full bg-[#FFD166] blur-[36px] opacity-70" />
          <div className={cn('absolute inset-5 rounded-full bg-[#FFD166]', !reduce && 'animate-sun-rotate')}>
            <svg viewBox="0 0 56 56" className="h-full w-full">
              {Array.from({ length: 12 }).map((_, i) => {
                const a = (i * Math.PI) / 6;
                const r = (n: number) => Math.round(n * 1e4) / 1e4;
                return (
                  <line
                    key={i}
                    x1={r(28 + Math.cos(a) * 18)}
                    y1={r(28 + Math.sin(a) * 18)}
                    x2={r(28 + Math.cos(a) * 26)}
                    y2={r(28 + Math.sin(a) * 26)}
                    stroke="#F4A261"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    opacity="0.75"
                  />
                );
              })}
              <circle cx="28" cy="28" r="17" fill="#FFD166" />
            </svg>
          </div>
        </div>
      </div>

      {/* Distant hills. */}
      <svg
        className="absolute bottom-0 h-[46%] w-full"
        viewBox="0 0 1440 340"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="hill-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B7CBB6" />
            <stop offset="100%" stopColor="#9BB89C" />
          </linearGradient>
          <linearGradient id="hill-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7FA97F" />
            <stop offset="100%" stopColor="#5E8C63" />
          </linearGradient>
          <linearGradient id="field" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8B5E3C" />
            <stop offset="100%" stopColor="#6B3E1C" />
          </linearGradient>
        </defs>

        <path d="M0 200 Q 240 130 520 190 T 1000 165 T 1440 205 L1440 340 L0 340 Z" fill="url(#hill-far)" opacity="0.75" />
        <path d="M0 250 Q 320 190 640 240 T 1120 225 T 1440 255 L1440 340 L0 340 Z" fill="url(#hill-mid)" opacity="0.85" />
        <path d="M0 292 Q 360 268 720 288 T 1440 282 L1440 340 L0 340 Z" fill="url(#field)" />
      </svg>

      {/* Baobab silhouette, right. */}
      <motion.svg
        className="absolute bottom-[8%] right-[4%] h-[42%] w-auto"
        viewBox="0 0 240 300"
        initial={reduce ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, ease: 'easeOut' }}
      >
        {/* The famously stout trunk and root-like crown. */}
        <path
          d="M96 300 C 92 240 88 200 84 176 C 76 168 70 154 74 142 L 166 142
             C 170 154 164 168 156 176 C 152 200 148 240 144 300 Z"
          fill="#4A3524"
        />
        <path
          d="M120 148 C 96 148 78 132 70 112 C 62 92 74 74 92 76 C 84 58 100 44 118 50
             C 128 34 152 36 158 54 C 178 48 194 64 186 82 C 202 88 204 112 188 122
             C 176 138 148 148 120 148 Z"
          fill="#3B2A1C"
          opacity="0.92"
        />
        {/* Bare upper branches. */}
        {[
          'M110 78 L 92 44 M 92 44 L 78 30 M 92 44 L 100 26',
          'M132 74 L 148 40 M 148 40 L 164 28 M 148 40 L 142 22',
          'M120 80 L 120 40 M 120 40 L 108 24 M 120 40 L 134 26',
        ].map((d) => (
          <path key={d} d={d} stroke="#3B2A1C" strokeWidth="4" strokeLinecap="round" fill="none" />
        ))}
      </motion.svg>

      {/* Crop field, left — stalks sway on a stagger. */}
      <svg className="absolute bottom-[6%] left-0 h-[26%] w-[52%]" viewBox="0 0 480 160" preserveAspectRatio="none">
        {Array.from({ length: 22 }).map((_, i) => {
          const x = 12 + i * 21;
          const h = 78 + ((i * 37) % 40);
          return (
            <g
              key={x}
              className={cn(!reduce && 'animate-crop-sway')}
              style={{
                transformOrigin: `${x}px 160px`,
                animationDelay: `${(i % 5) * 0.42}s`,
                animationDuration: `${4 + (i % 3) * 0.7}s`,
              }}
            >
              <path
                d={`M ${x} 160 C ${x - 4} ${160 - h * 0.5}, ${x + 4} ${160 - h * 0.78}, ${x} ${160 - h}`}
                stroke="#2D6A4F"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
                opacity="0.9"
              />
              <path
                d={`M ${x} ${160 - h * 0.55} Q ${x + 16} ${160 - h * 0.62} ${x + 20} ${160 - h * 0.42}
                    Q ${x + 10} ${160 - h * 0.5} ${x} ${160 - h * 0.52} Z`}
                fill="#3E8A63"
                opacity="0.85"
              />
              <path
                d={`M ${x} ${160 - h * 0.75} Q ${x - 16} ${160 - h * 0.82} ${x - 20} ${160 - h * 0.62}
                    Q ${x - 10} ${160 - h * 0.7} ${x} ${160 - h * 0.72} Z`}
                fill="#52A07A"
                opacity="0.8"
              />
              <circle cx={x} cy={160 - h - 2} r="3.6" fill="#F4A261" opacity="0.95" />
            </g>
          );
        })}
      </svg>

      {/* Warm haze so the copy always sits on adequate contrast. */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#FFF8EC]/92 via-[#FFF8EC]/55 to-transparent" />
    </div>
  );
}
