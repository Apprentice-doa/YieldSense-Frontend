'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * The save confirmation: a checkmark draws itself, then a crop sprouts out of
 * it — the app's visual grammar for "this took root".
 */
export default function SaveConfirmation({ show }: { show: boolean }) {
  const reduce = useReducedMotion();

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-savanna/20 bg-white px-5 py-3 shadow-lift">
            <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
              <circle cx="21" cy="21" r="20" fill="#2D6A4F" fillOpacity="0.1" />
              <motion.path
                d="M12 22 L18 28 L30 15"
                stroke="#2D6A4F"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduce ? 0 : 0.45, ease: 'easeOut' }}
              />
              {/* Stalk rising out of the tick. */}
              <motion.path
                d="M30 15 C 31 10, 29 7, 30 3"
                stroke="#52A07A"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.4, ease: 'easeOut' }}
              />
              <motion.path
                d="M30 8 Q 36 4 37 9 Q 33 11 30 9 Z"
                fill="#52A07A"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 14, delay: reduce ? 0 : 0.8 }}
                style={{ transformOrigin: '30px 9px' }}
              />
              <motion.circle
                cx="33"
                cy="4"
                r="2"
                fill="#FFD166"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 12, delay: reduce ? 0 : 1 }}
              />
            </svg>

            <div>
              <p className="font-heading text-sm font-bold text-ink">Changes saved</p>
              <p className="text-xs text-ink-muted">Your farm profile is up to date.</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
