'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { MONTHS, MONTHS_SHORT } from '@/lib/constants';
import { monthIndex } from '@/lib/utils';

interface CropCalendarWheelProps {
  plantingMonth?: string | null;
  harvestMonth?: string | null;
  size?: number;
  /** Crop glyph rendered at the centre. */
  icon?: string;
}

/**
 * A circular year: twelve month segments with the growing window swept out
 * between planting (green) and harvest (amber), and today marked on the rim.
 */
export default function CropCalendarWheel({
  plantingMonth,
  harvestMonth,
  size = 200,
  icon = '🌱',
}: CropCalendarWheelProps) {
  const reduce = useReducedMotion();
  const plant = monthIndex(plantingMonth);
  const harvest = monthIndex(harvestMonth);
  const current = new Date().getMonth();

  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 26;
  const stroke = 14;

  // Each month occupies 30°, starting at 12 o'clock.
  const angleFor = (i: number) => (i * 30 - 90) * (Math.PI / 180);
  const pointOn = (r: number, i: number, offset = 0) => {
    const a = angleFor(i) + offset;
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
  };

  const spanMonths =
    plant >= 0 && harvest >= 0 ? (harvest >= plant ? harvest - plant : 12 - plant + harvest) : 0;

  // Sweep arc from planting through harvest, handling year wrap.
  const sweepPath = (() => {
    if (plant < 0 || harvest < 0) return null;
    const start = pointOn(radius, plant);
    const end = pointOn(radius, harvest);
    const largeArc = spanMonths > 6 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
  })();

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        role="img"
        aria-label={
          plant >= 0 && harvest >= 0
            ? `Crop calendar: planted in ${MONTHS[plant]}, harvested in ${MONTHS[harvest]}, a ${spanMonths}-month season.`
            : 'Crop calendar: planting and harvest months not set yet.'
        }
      >
        <defs>
          <linearGradient id="wheel-season" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2D6A4F" />
            <stop offset="100%" stopColor="#F4A261" />
          </linearGradient>
        </defs>

        {/* Track. */}
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#E8F4F0" strokeWidth={stroke} />

        {/* Growing window. */}
        {sweepPath && (
          <motion.path
            d={sweepPath}
            fill="none"
            stroke="url(#wheel-season)"
            strokeWidth={stroke}
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: reduce ? 0 : 1.1, ease: 'easeOut' }}
          />
        )}

        {/* Month ticks and labels. */}
        {MONTHS.map((month, i) => {
          const outer = pointOn(radius + stroke / 2 + 2, i);
          const inner = pointOn(radius - stroke / 2 - 2, i);
          const label = pointOn(radius + stroke / 2 + 12, i);
          const isPlant = i === plant;
          const isHarvest = i === harvest;
          const isCurrent = i === current;

          return (
            <g key={month}>
              <line
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                stroke="#FFFFFF"
                strokeWidth="1.5"
                opacity="0.8"
              />
              <text
                x={label.x}
                y={label.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="font-mono"
                fontSize="8.5"
                fontWeight={isPlant || isHarvest || isCurrent ? 700 : 500}
                fill={
                  isPlant ? '#2D6A4F' : isHarvest ? '#D4823A' : isCurrent ? '#C8522A' : '#5A5A6E'
                }
              >
                {MONTHS_SHORT[i]}
              </text>
            </g>
          );
        })}

        {/* Planting and harvest markers. */}
        {plant >= 0 && (
          <motion.circle
            cx={pointOn(radius, plant).x}
            cy={pointOn(radius, plant).y}
            r="7"
            fill="#2D6A4F"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.5 }}
          />
        )}
        {harvest >= 0 && (
          <motion.circle
            cx={pointOn(radius, harvest).x}
            cy={pointOn(radius, harvest).y}
            r="7"
            fill="#F4A261"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.9 }}
          />
        )}

        {/* Today's hand. */}
        <motion.line
          x1={cx}
          y1={cy}
          x2={pointOn(radius - stroke, current).x}
          y2={pointOn(radius - stroke, current).y}
          stroke="#C8522A"
          strokeWidth="2"
          strokeLinecap="round"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
        />
        <circle cx={cx} cy={cy} r="24" fill="#FFFFFF" />
        <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle" fontSize="20">
          {icon}
        </text>
      </svg>

      <p className="mt-1 text-center text-[11px] text-ink-muted">
        {spanMonths > 0 ? (
          <>
            <span className="font-semibold text-ink">{spanMonths}-month</span> growing season
          </>
        ) : (
          'Pick planting and harvest months'
        )}
      </p>
    </div>
  );
}
