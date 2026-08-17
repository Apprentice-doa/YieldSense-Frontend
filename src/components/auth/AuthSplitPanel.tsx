'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import Logo from '@/components/ui/Logo';
import AfricanPatternBorder from '@/components/ui/AfricanPatternBorder';
import CropGrowthAnimation from '@/components/crops/CropGrowthAnimation';
import { cn } from '@/lib/utils';

interface AuthSplitPanelProps {
  eyebrow?: string;
  title: string;
  body?: string;
  /** Replaces the default crop-field illustration (e.g. login's time-of-day scene). */
  visual?: ReactNode;
  footer?: ReactNode;
  className?: string;
}

/**
 * The left half of the auth split screen: a full-height animated crop field
 * under an ambient sky, with the page's framing copy.
 */
export default function AuthSplitPanel({
  eyebrow,
  title,
  body,
  visual,
  footer,
  className,
}: AuthSplitPanelProps) {
  const reduce = useReducedMotion();

  return (
    <aside
      className={cn(
        'relative hidden overflow-hidden bg-sky text-white lg:flex lg:flex-col lg:justify-between',
        className,
      )}
    >
      {visual ?? <DefaultFieldVisual reduce={Boolean(reduce)} />}

      <div className="relative z-10 p-10">
        <Logo tone="dark" />
      </div>

      <div className="relative z-10 max-w-md p-10">
        {eyebrow && (
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-harvest">
            {eyebrow}
          </p>
        )}
        <h2 className="font-heading text-3xl font-extrabold leading-tight text-balance">
          {title}
        </h2>
        {body && <p className="mt-4 text-[15px] leading-relaxed text-white/70">{body}</p>}

        <div className="mt-8 flex items-end gap-4">
          <CropGrowthAnimation size="md" cropType="sorghum" yieldScore={0.85} loop cycleDuration={10} />
          <CropGrowthAnimation size="sm" cropType="maize" yieldScore={0.6} loop cycleDuration={13} />
        </div>

        {footer ?? (
          <p className="mt-8 text-xs text-white/45">
            Built at Carnegie Mellon University Africa ·{' '}
            <Link href="/" className="underline underline-offset-2 hover:text-harvest">
              Back to home
            </Link>
          </p>
        )}
      </div>

      <AfricanPatternBorder variant="kente" height={4} className="relative z-10" />
    </aside>
  );
}

/** Layered dusk sky, drifting mist and a swaying field of stalks. */
function DefaultFieldVisual({ reduce }: { reduce: boolean }) {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1C2E] via-[#1A3C5E] to-[#2A5C8E]" />

      {/* Moon / low sun glow. */}
      <motion.div
        className="absolute right-[16%] top-[14%] h-28 w-28 rounded-full bg-[#F4A261] blur-2xl"
        animate={reduce ? undefined : { opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />

      <svg
        className="absolute inset-x-0 bottom-0 h-[52%] w-full"
        viewBox="0 0 480 260"
        preserveAspectRatio="none"
      >
        <path d="M0 120 Q 120 88 240 116 T 480 108 L480 260 L0 260 Z" fill="#123049" opacity="0.9" />
        <path d="M0 168 Q 140 142 280 166 T 480 158 L480 260 L0 260 Z" fill="#0E2436" />

        {Array.from({ length: 16 }).map((_, i) => {
          const x = 14 + i * 30;
          const h = 62 + ((i * 43) % 46);
          return (
            <g
              key={x}
              className={cn(!reduce && 'animate-crop-sway')}
              style={{
                transformOrigin: `${x}px 260px`,
                animationDelay: `${(i % 4) * 0.5}s`,
                animationDuration: `${4.5 + (i % 3) * 0.8}s`,
              }}
            >
              <path
                d={`M ${x} 230 C ${x - 4} ${230 - h * 0.5}, ${x + 4} ${230 - h * 0.8}, ${x} ${230 - h}`}
                stroke="#2D6A4F"
                strokeWidth="2.6"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d={`M ${x} ${230 - h * 0.6} Q ${x + 13} ${230 - h * 0.68} ${x + 17} ${230 - h * 0.46}
                    Q ${x + 8} ${230 - h * 0.56} ${x} ${230 - h * 0.58} Z`}
                fill="#2D6A4F"
                opacity="0.75"
              />
              <circle cx={x} cy={230 - h - 2} r="3" fill="#F4A261" opacity="0.8" />
            </g>
          );
        })}
      </svg>

      {/* Depth wash so the copy reads cleanly over the scene. */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A1C2E] via-[#0A1C2E]/45 to-transparent" />
    </div>
  );
}
