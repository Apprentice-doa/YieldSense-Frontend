'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { clamp } from '@/lib/utils';
import { ACRES_PER_HECTARE } from '@/lib/constants';

interface FarmSizeVisualiserProps {
  /** Raw value the farmer typed. */
  value: number;
  unit: 'ha' | 'acres';
}

/**
 * A field outline that grows as the farmer types their farm size, with a
 * person-sized reference figure so the number stays tangible.
 */
export default function FarmSizeVisualiser({ value, unit }: FarmSizeVisualiserProps) {
  const reduce = useReducedMotion();
  const hectares = unit === 'acres' ? value / ACRES_PER_HECTARE : value;

  // Log scale: smallholder plots (0.2–5 ha) get most of the visual range,
  // while a 50 ha farm still fits inside the frame.
  const t = clamp(Math.log10(Math.max(hectares, 0.05) + 1) / Math.log10(51), 0.06, 1);
  const width = 40 + t * 200;
  const height = 30 + t * 110;

  // Roughly one furrow per tenth of a hectare, capped so it stays legible.
  const furrows = clamp(Math.round(hectares * 2) + 2, 3, 14);

  const spring = { type: 'spring' as const, stiffness: 100, damping: 15 };

  return (
    <div className="relative flex h-[190px] w-full items-end justify-center overflow-hidden rounded-xl bg-gradient-to-b from-mist to-white">
      <svg viewBox="0 0 300 190" className="h-full w-full" role="img" aria-label={`Farm plot of ${value || 0} ${unit}`}>
        <defs>
          <linearGradient id="fs-soil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A9784F" />
            <stop offset="100%" stopColor="#8B5E3C" />
          </linearGradient>
        </defs>

        {/* Horizon. */}
        <line x1="0" y1="140" x2="300" y2="140" stroke="#C8D4D0" strokeWidth="1" strokeDasharray="4 6" />

        {/* The plot itself, drawn in perspective. */}
        <motion.g
          animate={{ opacity: 1 }}
          initial={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.path
            d=""
            animate={{
              d: `M ${150 - width / 2} ${168}
                  L ${150 - width / 2 + width * 0.16} ${168 - height}
                  L ${150 + width / 2 - width * 0.16} ${168 - height}
                  L ${150 + width / 2} ${168} Z`,
            }}
            transition={reduce ? { duration: 0 } : spring}
            fill="url(#fs-soil)"
            stroke="#6B3E1C"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Furrows — count scales with the plot area. */}
          {Array.from({ length: furrows }).map((_, i) => {
            const f = (i + 1) / (furrows + 1);
            const y = 168 - height * f;
            const w = width * (1 - 0.32 * f);
            return (
              <motion.line
                key={i}
                animate={{ x1: 150 - w / 2, x2: 150 + w / 2, y1: y, y2: y }}
                transition={reduce ? { duration: 0 } : { ...spring, delay: i * 0.02 }}
                stroke="#6B3E1C"
                strokeOpacity="0.4"
                strokeWidth="1.4"
              />
            );
          })}

          {/* Crop dots on the near edge. */}
          {Array.from({ length: Math.min(9, furrows) }).map((_, i) => (
            <motion.circle
              key={`c-${i}`}
              r="2.6"
              fill="#2D6A4F"
              animate={{
                cx: 150 - width / 2 + ((i + 1) * width) / (Math.min(9, furrows) + 1),
                cy: 162,
              }}
              transition={reduce ? { duration: 0 } : spring}
            />
          ))}
        </motion.g>

        {/* Human figure for scale — the plot is only meaningful next to a person. */}
        <g transform="translate(278, 150)">
          <circle cx="0" cy="-16" r="3.6" fill="#2C3E50" />
          <path d="M0 -12 L0 -3 M0 -9 L-4 -5 M0 -9 L4 -5 M0 -3 L-3.5 4 M0 -3 L3.5 4"
                stroke="#2C3E50" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      </svg>

      <div className="absolute left-4 top-4">
        <p className="font-mono text-2xl font-bold text-earth">
          {value > 0 ? value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '—'}
        </p>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
          {unit === 'ha' ? 'hectares' : 'acres'}
        </p>
        {value > 0 && (
          <p className="mt-1 text-[11px] text-ink-muted/80">
            ≈ {unit === 'ha'
              ? `${(value * ACRES_PER_HECTARE).toFixed(1)} acres`
              : `${(value / ACRES_PER_HECTARE).toFixed(2)} ha`}
          </p>
        )}
      </div>
    </div>
  );
}
