'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * The AI's face. Deliberately a leaf, not a robot — the advisor should read as
 * a knowledgeable neighbour, not a machine.
 */
export default function LeafAvatar({
  size = 32,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.span
      className={cn('inline-grid shrink-0 place-items-center rounded-full bg-savanna/12', className)}
      style={{ width: size, height: size }}
      animate={reduce ? undefined : { rotate: [-3, 3, -3] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none">
        <path
          d="M20 4c0 9-5.5 13.5-12 14 0-8 4.5-13 12-14Z"
          fill="#2D6A4F"
        />
        <path
          d="M20 4C13 7 9 12 8 18"
          stroke="#A8DCC0"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path d="M8 18 L5 21" stroke="#8B5E3C" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </motion.span>
  );
}
