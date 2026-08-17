'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { MONTHS, MONTHS_SHORT } from '@/lib/constants';
import { cn, monthIndex } from '@/lib/utils';

interface SeasonTimelineProps {
  plantingMonth?: string | null;
  harvestMonth?: string | null;
  /** Show the 12 month letters beneath the bar. */
  showLabels?: boolean;
  className?: string;
}

/**
 * A 12-month bar: green at planting, amber at harvest, with the growing window
 * filling in between and a pulsing marker on the current month.
 */
export default function SeasonTimeline({
  plantingMonth,
  harvestMonth,
  showLabels = true,
  className,
}: SeasonTimelineProps) {
  const reduce = useReducedMotion();
  const plant = monthIndex(plantingMonth);
  const harvest = monthIndex(harvestMonth);
  const current = new Date().getMonth();

  // Seasons can wrap the year end (e.g. Oct → Feb), so walk forward from plant.
  const inSeason = (i: number): boolean => {
    if (plant < 0 || harvest < 0) return false;
    if (harvest >= plant) return i >= plant && i <= harvest;
    return i >= plant || i <= harvest;
  };

  const seasonMonths = MONTHS.map((_, i) => inSeason(i));
  const spanCount = seasonMonths.filter(Boolean).length;

  return (
    <div className={cn('w-full', className)}>
      <div
        className="flex h-2.5 w-full gap-[2px] overflow-hidden rounded-full bg-mist"
        role="img"
        aria-label={`Season from ${plantingMonth ?? 'unknown'} to ${harvestMonth ?? 'unknown'}. ${spanCount} months.`}
      >
        {MONTHS.map((month, i) => {
          const active = seasonMonths[i];
          const isPlant = i === plant;
          const isHarvest = i === harvest;
          const color = isPlant
            ? '#2D6A4F'
            : isHarvest
              ? '#F4A261'
              : active
                ? '#52A07A'
                : 'transparent';

          return (
            <motion.span
              key={month}
              className="h-full flex-1 rounded-full"
              style={{ backgroundColor: color }}
              initial={reduce ? false : { scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: active ? 1 : 0.35 }}
              transition={{
                duration: 0.4,
                delay: reduce ? 0 : i * 0.045,
                ease: 'easeOut',
              }}
            />
          );
        })}
      </div>

      {showLabels && (
        <div className="mt-1.5 flex w-full gap-[2px]">
          {MONTHS_SHORT.map((m, i) => (
            <span
              key={m}
              className={cn(
                'relative flex-1 text-center text-[9px] font-medium tabular-nums',
                i === current ? 'text-soil' : 'text-ink-muted/50',
              )}
            >
              {m[0]}
              {i === current && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute -top-[13px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-soil',
                    !reduce && 'animate-pulse-glow',
                  )}
                />
              )}
            </span>
          ))}
        </div>
      )}

      <div className="mt-2 flex items-center justify-between text-[11px] text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-savanna" aria-hidden="true" />
          Plant {plantingMonth ?? '—'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          Harvest {harvestMonth ?? '—'}
          <span className="h-2 w-2 rounded-full bg-harvest" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
