'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface LoadingHarvestProps {
  message?: string;
  /** Fills the viewport rather than its container. */
  fullscreen?: boolean;
  className?: string;
}

/**
 * The app-wide waiting state: a field of stalks under a sun crossing the sky.
 * Used for route loads and while the AI is composing a reply.
 */
export default function LoadingHarvest({
  message = 'YieldSense is thinking…',
  fullscreen = false,
  className,
}: LoadingHarvestProps) {
  const reduce = useReducedMotion();

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center gap-6 px-6 py-16',
        fullscreen && 'fixed inset-0 z-50 bg-[#FDFAF6]/92 backdrop-blur-sm',
        className,
      )}
    >
      <svg width="220" height="130" viewBox="0 0 220 130" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="lh-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E8F4F0" />
            <stop offset="100%" stopColor="#FFF6E5" />
          </linearGradient>
          <linearGradient id="lh-soil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8B5E3C" />
            <stop offset="100%" stopColor="#6B3E1C" />
          </linearGradient>
        </defs>

        <rect width="220" height="104" rx="14" fill="url(#lh-sky)" />

        {/* Sun crossing the sky — the same 60s arc as the landing hero, sped up. */}
        <motion.g
          initial={{ x: 0 }}
          animate={reduce ? { x: 90 } : { x: [10, 180] }}
          transition={reduce ? { duration: 0 } : { duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <motion.circle
            cx="0"
            cy="30"
            r="12"
            fill="#FFD166"
            animate={reduce ? undefined : { cy: [34, 22, 34] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.g>

        {/* Ground. */}
        <path d="M0 90 Q 110 78 220 90 L220 104 L0 104 Z" fill="url(#lh-soil)" />

        {/* Field of stalks, each drawing in on a stagger. */}
        {[24, 52, 80, 110, 140, 168, 196].map((x, i) => (
          <motion.path
            key={x}
            d={`M ${x} 92 C ${x - 3} 78, ${x + 3} 66, ${x} 52`}
            stroke="#2D6A4F"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0, opacity: 0.4 }}
            animate={
              reduce
                ? { pathLength: 1, opacity: 1 }
                : { pathLength: [0, 1, 1], opacity: [0.4, 1, 0.6] }
            }
            transition={
              reduce
                ? { duration: 0 }
                : { duration: 2.2, repeat: Infinity, delay: i * 0.18, ease: 'easeOut' }
            }
          />
        ))}
        {[24, 52, 80, 110, 140, 168, 196].map((x, i) => (
          <motion.circle
            key={`head-${x}`}
            cx={x}
            cy="50"
            r="3.4"
            fill="#F4A261"
            initial={{ scale: 0 }}
            animate={reduce ? { scale: 1 } : { scale: [0, 1, 0.8] }}
            transition={
              reduce
                ? { duration: 0 }
                : { duration: 2.2, repeat: Infinity, delay: i * 0.18 + 0.6 }
            }
          />
        ))}
      </svg>

      <div className="flex items-center gap-2">
        <p className="font-heading text-sm font-semibold text-ink/80">{message}</p>
        {/* Grain dots — the ellipsis, rendered as seeds. */}
        <span className="flex items-center gap-1" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-harvest"
              animate={reduce ? undefined : { y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
