'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { WeatherState } from '@/types/weather';
import { WEATHER_THEMES } from '@/lib/weather';
import AfricanPatternBorder from './AfricanPatternBorder';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: ReactNode;
  unit?: string;
  icon?: ReactNode;
  /** Percentage change vs the previous season. */
  trend?: number | null;
  tone?: 'soil' | 'savanna' | 'harvest' | 'rain';
  /** Ambient wash matching the current season. */
  weatherState?: WeatherState;
  footer?: ReactNode;
  delay?: number;
  className?: string;
}

const TONES = {
  soil: { text: 'text-soil', bg: 'bg-soil/10', pattern: 'kente' as const },
  savanna: { text: 'text-savanna', bg: 'bg-savanna/10', pattern: 'adinkra' as const },
  harvest: { text: 'text-harvest-dark', bg: 'bg-harvest/15', pattern: 'kente' as const },
  rain: { text: 'text-rain-dark', bg: 'bg-rain/10', pattern: 'geometric' as const },
};

export default function StatCard({
  label,
  value,
  unit,
  icon,
  trend,
  tone = 'savanna',
  weatherState = 'morning',
  footer,
  delay = 0,
  className,
}: StatCardProps) {
  const reduce = useReducedMotion();
  const t = TONES[tone];
  const theme = WEATHER_THEMES[weatherState];

  const TrendIcon = trend == null ? Minus : trend > 0 ? ArrowUpRight : trend < 0 ? ArrowDownRight : Minus;
  const trendColor =
    trend == null || trend === 0
      ? 'text-ink-muted'
      : trend > 0
        ? 'text-savanna'
        : 'text-soil';

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 15, delay }}
      className={cn('card relative overflow-hidden', className)}
    >
      <AfricanPatternBorder variant={t.pattern} height={3} opacity={0.85} />

      {/* Weather-appropriate ambient wash behind the numbers. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: theme.overlay, opacity: 0.5 }}
      />

      <div className="relative p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">
            {label}
          </p>
          {icon && (
            <span className={cn('grid h-9 w-9 place-items-center rounded-xl', t.bg, t.text)}>
              {icon}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-baseline gap-1.5">
          <span className={cn('font-mono text-3xl font-bold leading-none tabular-nums', t.text)}>
            {value}
          </span>
          {unit && <span className="text-sm font-medium text-ink-muted">{unit}</span>}
        </div>

        {trend != null && (
          <p className={cn('mt-2 inline-flex items-center gap-1 text-xs font-semibold', trendColor)}>
            <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {Math.abs(trend).toFixed(1)}%
            <span className="font-normal text-ink-muted">vs last season</span>
          </p>
        )}

        {footer && <div className="mt-3 border-t border-ink/5 pt-3">{footer}</div>}
      </div>
    </motion.div>
  );
}
