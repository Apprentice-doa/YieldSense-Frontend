'use client';

import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface ConfettiBurstProps {
  /** Number of flecks — kept modest so low-end devices stay smooth. */
  count?: number;
  className?: string;
}

const COLORS = ['#FFD166', '#F4A261', '#C8522A', '#2D6A4F', '#8B5E3C'];

/** A golden burst of grain — the app's success gesture. */
export default function ConfettiBurst({ count = 26, className }: ConfettiBurstProps) {
  const reduce = useReducedMotion();

  const flecks = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const distance = 70 + Math.random() * 90;
        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance - 24, // bias upward, then gravity pulls back
          rotate: Math.random() * 540 - 270,
          color: COLORS[i % COLORS.length],
          size: 4 + Math.random() * 5,
          delay: Math.random() * 0.16,
        };
      }),
    [count],
  );

  if (reduce) return null;

  return (
    <div
      aria-hidden="true"
      className={className}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
    >
      <div style={{ position: 'absolute', left: '50%', top: '50%' }}>
        {flecks.map((f) => (
          <motion.span
            key={f.id}
            initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
            animate={{ x: f.x, y: [f.y, f.y + 110], opacity: [1, 1, 0], scale: 1, rotate: f.rotate }}
            transition={{ duration: 1.5, delay: f.delay, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              width: f.size,
              height: f.size * 0.45,
              borderRadius: 2,
              backgroundColor: f.color,
            }}
          />
        ))}
      </div>
    </div>
  );
}
