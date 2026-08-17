'use client';

import { motion, useReducedMotion } from 'framer-motion';

/**
 * An envelope with a letter lifting out of it — the waiting state while the
 * farmer looks for their code. Pure SVG rather than a Lottie payload, so it
 * costs nothing to download.
 */
export default function FlyingEnvelope() {
  const reduce = useReducedMotion();

  return (
    <div className="relative mx-auto h-[132px] w-[180px]" aria-hidden="true">
      <svg viewBox="0 0 180 132" className="h-full w-full">
        <defs>
          <linearGradient id="env-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E07A52" />
            <stop offset="100%" stopColor="#C8522A" />
          </linearGradient>
        </defs>

        {/* Letter flying out. */}
        <motion.g
          initial={{ y: 18, opacity: 0, rotate: -4 }}
          animate={
            reduce
              ? { y: -6, opacity: 1, rotate: 0 }
              : { y: [18, -14, -10, 18], opacity: [0, 1, 1, 0], rotate: [-4, 2, -1, -4] }
          }
          transition={
            reduce
              ? { duration: 0 }
              : { duration: 4.2, repeat: Infinity, times: [0, 0.28, 0.72, 1], ease: 'easeInOut' }
          }
        >
          <rect x="52" y="30" width="76" height="52" rx="5" fill="#FFF8EC" stroke="#D9C6A8" strokeWidth="1.5" />
          <rect x="62" y="42" width="46" height="3.5" rx="1.75" fill="#C8D4D0" />
          <rect x="62" y="52" width="56" height="3.5" rx="1.75" fill="#C8D4D0" />
          <rect x="62" y="62" width="34" height="3.5" rx="1.75" fill="#C8D4D0" />
          <text x="112" y="72" fontSize="15" fontWeight="700" fill="#2D6A4F" fontFamily="monospace">
            ✓
          </text>
        </motion.g>

        {/* Envelope body. */}
        <path d="M34 58 h112 a6 6 0 0 1 6 6 v50 a6 6 0 0 1 -6 6 h-112 a6 6 0 0 1 -6 -6 v-50 a6 6 0 0 1 6 -6 Z" fill="url(#env-body)" />
        {/* Front flap, drawn over the letter so it reads as emerging from inside. */}
        <path d="M28 66 L90 104 L152 66 L152 114 a6 6 0 0 1 -6 6 h-112 a6 6 0 0 1 -6 -6 Z" fill="#9E3D1A" />
        <path d="M28 64 L90 100 L152 64" stroke="#7E2D10" strokeWidth="2" fill="none" strokeLinejoin="round" />

        {/* Sparkles that travel with the letter. */}
        {[
          { x: 44, y: 40, d: 0 },
          { x: 140, y: 34, d: 0.6 },
          { x: 152, y: 62, d: 1.2 },
        ].map((s) => (
          <motion.circle
            key={`${s.x}-${s.y}`}
            cx={s.x}
            cy={s.y}
            r="2.6"
            fill="#FFD166"
            animate={reduce ? { opacity: 0.7 } : { opacity: [0, 1, 0], scale: [0.6, 1.3, 0.6] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: s.d }}
          />
        ))}
      </svg>
    </div>
  );
}
