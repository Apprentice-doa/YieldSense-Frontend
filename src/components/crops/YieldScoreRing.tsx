'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn, formatNumber } from '@/lib/utils';

interface YieldScoreRingProps {
  /** The headline yield figure shown in the centre. */
  value: number;
  /** Farmer's historical average — the ring is scored against this. */
  baseline?: number;
  unit?: string;
  size?: number;
  strokeWidth?: number;
  label?: string;
  className?: string;
}

/** Above baseline reads green, at baseline amber, below red. */
function toneFor(ratio: number): { stroke: string; text: string; word: string } {
  if (ratio >= 1.05) return { stroke: '#2D6A4F', text: 'text-savanna', word: 'Above baseline' };
  if (ratio >= 0.95) return { stroke: '#F4A261', text: 'text-harvest-dark', word: 'At baseline' };
  return { stroke: '#C8522A', text: 'text-soil', word: 'Below baseline' };
}

export default function YieldScoreRing({
  value,
  baseline,
  unit = 't/ha',
  size = 140,
  strokeWidth = 12,
  label,
  className,
}: YieldScoreRingProps) {
  const reduce = useReducedMotion();
  const base = baseline && baseline > 0 ? baseline : value || 1;
  const ratio = base > 0 ? value / base : 0;
  // The ring reads baseline at 70% full, so exceeding it still has headroom.
  const fill = Math.max(0, Math.min(1, (ratio * 0.7)));
  const tone = toneFor(ratio);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const displayed = useCountUp(value, reduce ? 0 : 1200);

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg
        width={size}
        height={size}
        role="img"
        aria-label={`${label ?? 'Predicted yield'}: ${formatNumber(value, 2)} ${unit}. ${tone.word}.`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#E8F4F0"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={tone.stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - fill) }}
          transition={{ duration: reduce ? 0 : 1.4, ease: 'easeOut' }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        {/* Baseline tick at the 70% mark. */}
        {baseline ? (
          <line
            x1={size / 2}
            y1={strokeWidth / 2 + 1}
            x2={size / 2}
            y2={strokeWidth + 5}
            stroke="#1A1A2E"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeLinecap="round"
            transform={`rotate(${-90 + 0.7 * 360} ${size / 2} ${size / 2})`}
          />
        ) : null}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={cn('font-mono text-2xl font-bold tabular-nums', tone.text)}>
          {formatNumber(displayed, 2)}
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
          {unit}
        </span>
        {label && (
          <span className="mt-0.5 max-w-[80%] text-[10px] leading-tight text-ink-muted/80">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

/** Count-up from zero on mount, easing out so the last digits settle gently. */
function useCountUp(target: number, durationMs: number): number {
  const [value, setValue] = useState(durationMs === 0 ? target : 0);
  const frame = useRef(0);

  useEffect(() => {
    if (durationMs === 0) {
      setValue(target);
      return undefined;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(target * eased);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [target, durationMs]);

  return value;
}
