'use client';

import { motion } from 'framer-motion';
import { cn, hashToUnit, initialsOf } from '@/lib/utils';

interface FarmerAvatarProps {
  name?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Adds a pulsing ring — used when the farmer's session is live. */
  active?: boolean;
  className?: string;
}

/** Warm earth tones, cycled deterministically so a farmer keeps their colour. */
const PALETTE = [
  { bg: '#C8522A', ring: 'rgba(200,82,42,0.35)' },   // laterite
  { bg: '#2D6A4F', ring: 'rgba(45,106,79,0.35)' },   // savanna green
  { bg: '#D4823A', ring: 'rgba(212,130,58,0.35)' },  // harvest gold
  { bg: '#8B5E3C', ring: 'rgba(139,94,60,0.35)' },   // rich earth
];

const SIZES = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-16 w-16 text-lg',
};

export default function FarmerAvatar({
  name,
  size = 'md',
  active = false,
  className,
}: FarmerAvatarProps) {
  const initials = initialsOf(name);
  const tone = PALETTE[Math.floor(hashToUnit(name ?? 'YieldSense') * PALETTE.length) % PALETTE.length];

  return (
    <div className={cn('relative inline-flex shrink-0', className)}>
      {active && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full"
          initial={{ boxShadow: `0 0 0 0 ${tone.ring}` }}
          animate={{ boxShadow: [`0 0 0 0 ${tone.ring}`, `0 0 0 8px rgba(0,0,0,0)`] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-full font-heading font-bold text-white',
          'ring-2 ring-white/70',
          SIZES[size],
        )}
        style={{ backgroundColor: tone.bg }}
        aria-hidden="true"
      >
        {initials}
      </span>
      <span className="sr-only">{name ?? 'Farmer'}</span>
    </div>
  );
}
