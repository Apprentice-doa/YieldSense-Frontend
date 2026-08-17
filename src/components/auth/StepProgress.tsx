'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StepProgressProps {
  steps: string[];
  /** Zero-based index of the active step. */
  current: number;
}

/** Wizard progress: a growing green bar with a marker per completed step. */
export default function StepProgress({ steps, current }: StepProgressProps) {
  const reduce = useReducedMotion();
  const pct = ((current + 1) / steps.length) * 100;

  return (
    <div>
      <div className="mb-2.5 flex items-baseline justify-between">
        <p className="font-heading text-sm font-bold text-ink">{steps[current]}</p>
        <p className="font-mono text-xs font-semibold text-ink-muted">
          Step {current + 1} of {steps.length}
        </p>
      </div>

      <div
        className="relative h-2 w-full overflow-hidden rounded-full bg-mist"
        role="progressbar"
        aria-valuenow={current + 1}
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-label={`Signup progress: ${steps[current]}`}
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-savanna via-savanna-light to-harvest"
          initial={reduce ? false : { width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 100, damping: 18 }}
        />
      </div>

      <ol className="mt-3 flex justify-between">
        {steps.map((step, i) => (
          <li key={step} className="flex flex-1 flex-col items-center gap-1.5">
            <span
              className={cn(
                'grid h-6 w-6 place-items-center rounded-full border-2 text-[10px] font-bold transition-colors',
                i < current
                  ? 'border-savanna bg-savanna text-white'
                  : i === current
                    ? 'border-soil bg-white text-soil'
                    : 'border-ink/15 bg-white text-ink-muted/60',
              )}
            >
              {i < current ? <Check className="h-3 w-3" aria-hidden="true" /> : i + 1}
            </span>
            <span
              className={cn(
                'hidden text-center text-[10px] font-medium leading-tight sm:block',
                i === current ? 'text-ink' : 'text-ink-muted/70',
              )}
            >
              {step}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
