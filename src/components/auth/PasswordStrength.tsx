'use client';

import { motion, useReducedMotion } from 'framer-motion';
import CropGrowthAnimation from '@/components/crops/CropGrowthAnimation';
import type { GrowthStage } from '@/types/weather';
import { cn } from '@/lib/utils';

interface PasswordStrengthProps {
  password: string;
}

export interface StrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  stage: GrowthStage;
  label: string;
  hint: string;
}

/** Scores length, case mixing, digits and symbols — four points available. */
export function scorePassword(password: string): StrengthResult {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;

  const capped = Math.min(4, score) as StrengthResult['score'];

  const table: Record<StrengthResult['score'], Omit<StrengthResult, 'score'>> = {
    0: { stage: 'seed', label: 'Too short', hint: 'Use at least 8 characters.' },
    1: { stage: 'seedling', label: 'Weak', hint: 'Add more length — 12 characters is safer.' },
    2: { stage: 'growing', label: 'Fair', hint: 'Mix upper and lower case letters.' },
    3: { stage: 'mature', label: 'Strong', hint: 'Add a number and a symbol to finish.' },
    4: { stage: 'harvest', label: 'Very strong', hint: 'Ready to harvest.' },
  };

  return { score: capped, ...table[capped] };
}

const TONES = ['bg-ink/20', 'bg-soil', 'bg-harvest', 'bg-savanna-light', 'bg-savanna'];
const TEXT_TONES = ['text-ink-muted', 'text-soil', 'text-harvest-dark', 'text-savanna', 'text-savanna'];

/** Strength meter rendered as a plant: weak is a seedling, strong is a full crop. */
export default function PasswordStrength({ password }: PasswordStrengthProps) {
  const reduce = useReducedMotion();
  const { score, stage, label, hint } = scorePassword(password);
  const empty = password.length === 0;

  return (
    <div className="flex items-center gap-4 rounded-xl border border-ink/8 bg-mist/40 p-3">
      <div className="grid h-[72px] w-[52px] shrink-0 place-items-end">
        <CropGrowthAnimation
          size="sm"
          cropType="maize"
          stage={empty ? 'seed' : stage}
          yieldScore={empty ? 0 : (score + 1) / 5}
          label={`Password strength: ${empty ? 'empty' : label}`}
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className={cn('font-heading text-sm font-bold', empty ? 'text-ink-muted' : TEXT_TONES[score])}>
            {empty ? 'Enter a password' : label}
          </p>
          <p className="font-mono text-[11px] text-ink-muted">{score}/4</p>
        </div>

        <div className="mt-2 flex gap-1.5" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <motion.span
              key={i}
              className={cn('h-1.5 flex-1 rounded-full', i < score ? TONES[score] : 'bg-ink/10')}
              initial={reduce ? false : { scaleX: 0.4, opacity: 0.5 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.25, delay: i * 0.05 }}
            />
          ))}
        </div>

        <p className="mt-1.5 text-[11px] leading-snug text-ink-muted" aria-live="polite">
          {empty ? 'Your password protects your farm records.' : hint}
        </p>
      </div>
    </div>
  );
}
