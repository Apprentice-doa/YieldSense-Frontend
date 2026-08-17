'use client';

import { useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * Geometric pattern strips drawn from West African textile and Adinkra motifs.
 * Used as card top-accents and section dividers — deliberately restrained so
 * the pattern reads as heritage, not wallpaper.
 */

export type PatternVariant = 'kente' | 'adinkra' | 'geometric';

interface AfricanPatternBorderProps {
  variant?: PatternVariant;
  /** Strip thickness in px (2–4 is the intended range). */
  height?: number;
  className?: string;
  colors?: [string, string, string];
  opacity?: number;
}

const DEFAULT_COLORS: Record<PatternVariant, [string, string, string]> = {
  kente: ['#C8522A', '#F4A261', '#2D6A4F'],
  adinkra: ['#2D6A4F', '#8B5E3C', '#FFD166'],
  geometric: ['#1A3C5E', '#4A90D9', '#F4A261'],
};

export default function AfricanPatternBorder({
  variant = 'kente',
  height = 4,
  className,
  colors,
  opacity = 1,
}: AfricanPatternBorderProps) {
  const id = useId().replace(/:/g, '');
  const [a, b, c] = colors ?? DEFAULT_COLORS[variant];

  return (
    <svg
      className={cn('block w-full', className)}
      height={height}
      preserveAspectRatio="none"
      viewBox="0 0 48 8"
      aria-hidden="true"
      style={{ opacity }}
    >
      <defs>
        <pattern id={`p-${id}`} width="48" height="8" patternUnits="userSpaceOnUse">
          {variant === 'kente' && (
            <>
              {/* Warp/weft blocks — the alternating strip weave of kente cloth. */}
              <rect width="48" height="8" fill={b} />
              <rect x="0" width="8" height="8" fill={a} />
              <rect x="16" width="8" height="8" fill={c} />
              <rect x="32" width="8" height="8" fill={a} />
              <rect x="8" y="3" width="8" height="2" fill={c} />
              <rect x="24" y="3" width="8" height="2" fill={a} />
              <rect x="40" y="3" width="8" height="2" fill={c} />
            </>
          )}
          {variant === 'adinkra' && (
            <>
              <rect width="48" height="8" fill={a} />
              {/* Stylised nsoromma (star) repeat. */}
              {[6, 18, 30, 42].map((x) => (
                <path
                  key={x}
                  d={`M ${x} 1 L ${x + 1.6} 3.2 L ${x + 4} 4 L ${x + 1.6} 4.8 L ${x} 7 L ${x - 1.6} 4.8 L ${x - 4} 4 L ${x - 1.6} 3.2 Z`}
                  fill={c}
                />
              ))}
              {[12, 24, 36, 48].map((x) => (
                <rect key={x} x={x - 1} y="3" width="2" height="2" fill={b} />
              ))}
            </>
          )}
          {variant === 'geometric' && (
            <>
              <rect width="48" height="8" fill={a} />
              {/* Zigzag band. */}
              <path
                d="M0 8 L6 0 L12 8 L18 0 L24 8 L30 0 L36 8 L42 0 L48 8"
                stroke={b}
                strokeWidth="2"
                fill="none"
              />
              {[6, 18, 30, 42].map((x) => (
                <circle key={x} cx={x} cy="4" r="1.2" fill={c} />
              ))}
            </>
          )}
        </pattern>
      </defs>
      <rect width="48" height="8" fill={`url(#p-${id})`} />
    </svg>
  );
}
