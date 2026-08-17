'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { WeatherCondition } from '@/types/weather';
import WeatherIcon from './WeatherIcon';
import { cn } from '@/lib/utils';

interface WeatherBadgeProps {
  condition: WeatherCondition;
  label: string;
  size?: 'sm' | 'md';
  /** Adds a soft floating motion — used for the landing hero badge. */
  floating?: boolean;
  className?: string;
}

const TONES: Record<WeatherCondition, string> = {
  sunny: 'border-harvest/40 bg-harvest/15 text-harvest-dark',
  rainy: 'border-rain/40 bg-rain/12 text-rain-dark',
  dry: 'border-soil/40 bg-soil/12 text-soil-dark',
  storm: 'border-storm/40 bg-storm/12 text-storm',
  cloudy: 'border-savanna/30 bg-mist text-savanna-dark',
  night: 'border-sky-light/40 bg-sky/12 text-sky',
};

export default function WeatherBadge({
  condition,
  label,
  size = 'md',
  floating = false,
  className,
}: WeatherBadgeProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={
        floating && !reduce
          ? { opacity: 1, y: [0, -8, 0] }
          : { opacity: 1, y: 0 }
      }
      transition={
        floating && !reduce
          ? { y: { duration: 3, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 0.4 } }
          : { type: 'spring', stiffness: 100, damping: 15 }
      }
      className={cn(
        'inline-flex items-center gap-2 rounded-full border font-heading font-semibold backdrop-blur-sm',
        size === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-4 py-2 text-[13px]',
        TONES[condition],
        className,
      )}
    >
      <WeatherIcon condition={condition} size={size === 'sm' ? 16 : 20} />
      <span className="whitespace-nowrap">{label}</span>
    </motion.div>
  );
}
