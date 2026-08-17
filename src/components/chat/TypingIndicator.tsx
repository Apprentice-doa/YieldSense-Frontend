'use client';

import { motion, useReducedMotion } from 'framer-motion';

/**
 * The "AI is thinking" state, drawn as three seedlings pushing out of the soil
 * rather than generic bouncing dots.
 */
export default function TypingIndicator() {
  const reduce = useReducedMotion();

  return (
    <div
      className="inline-flex items-center gap-2.5 rounded-2xl rounded-bl-md border border-ink/5 bg-white px-4 py-3 shadow-sm"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">YieldSense is thinking</span>

      <svg width="46" height="26" viewBox="0 0 46 26" fill="none" aria-hidden="true">
        {/* Soil line the seedlings emerge from. */}
        <path d="M2 22 h42" stroke="#8B5E3C" strokeWidth="2" strokeLinecap="round" opacity="0.35" />

        {[8, 23, 38].map((x, i) => (
          <motion.g
            key={x}
            animate={reduce ? { opacity: 1 } : { opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.22, ease: 'easeInOut' }}
          >
            <motion.path
              d={`M ${x} 22 L ${x} 10`}
              stroke="#2D6A4F"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={{ pathLength: 0.2 }}
              animate={reduce ? { pathLength: 1 } : { pathLength: [0.2, 1, 0.2] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.22, ease: 'easeInOut' }}
            />
            <motion.path
              d={`M ${x} 13 Q ${x + 6} 10 ${x + 7} 14 Q ${x + 2} 15 ${x} 14 Z`}
              fill="#52A07A"
              initial={{ scale: 0 }}
              animate={reduce ? { scale: 1 } : { scale: [0, 1, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.22 + 0.15 }}
              style={{ transformOrigin: `${x}px 13px` }}
            />
          </motion.g>
        ))}
      </svg>

      <span className="text-xs font-medium text-ink-muted">Thinking…</span>
    </div>
  );
}
