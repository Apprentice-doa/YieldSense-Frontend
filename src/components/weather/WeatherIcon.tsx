'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { WeatherCondition } from '@/types/weather';
import { cn } from '@/lib/utils';

/**
 * Hand-drawn-feeling weather icons — warm and rounded rather than cold and
 * geometric. Each condition carries its own gentle motion.
 */

interface WeatherIconProps {
  condition: WeatherCondition;
  size?: number;
  className?: string;
  /** Freeze all motion (used inside dense lists). */
  still?: boolean;
}

export default function WeatherIcon({
  condition,
  size = 24,
  className,
  still = false,
}: WeatherIconProps) {
  const reduce = useReducedMotion();
  const animate = !still && !reduce;

  const common = {
    width: size,
    height: size,
    viewBox: '0 0 32 32',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: cn('shrink-0', className),
    'aria-hidden': true as const,
  };

  if (condition === 'rainy') {
    return (
      <svg {...common}>
        <path
          d="M9 17a5 5 0 0 1 .6-9.96A7 7 0 0 1 23 8.5a4.5 4.5 0 0 1-.5 8.5H9Z"
          fill="#B9D4EE"
          stroke="#4A90D9"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {[10, 16, 22].map((x, i) => (
          <motion.line
            key={x}
            x1={x}
            y1={20}
            x2={x - 2}
            y2={26}
            stroke="#4A90D9"
            strokeWidth="1.8"
            strokeLinecap="round"
            initial={false}
            animate={animate ? { opacity: [0, 1, 0], y: [0, 4, 8] } : { opacity: 0.8 }}
            transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.28, ease: 'easeIn' }}
          />
        ))}
      </svg>
    );
  }

  if (condition === 'storm') {
    return (
      <svg {...common}>
        <path
          d="M9 17a5 5 0 0 1 .6-9.96A7 7 0 0 1 23 8.5a4.5 4.5 0 0 1-.5 8.5H9Z"
          fill="#93A4B4"
          stroke="#2C3E50"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <motion.path
          d="M17 19l-4 5h3l-1.5 5 5.5-6.5h-3L18 19h-1Z"
          fill="#FFD166"
          stroke="#D4823A"
          strokeWidth="1"
          strokeLinejoin="round"
          initial={false}
          animate={animate ? { opacity: [1, 0.25, 1, 0.4, 1] } : { opacity: 1 }}
          transition={{ duration: 2.4, repeat: Infinity, times: [0, 0.1, 0.16, 0.24, 1] }}
        />
      </svg>
    );
  }

  if (condition === 'cloudy') {
    return (
      <svg {...common}>
        <motion.g
          initial={false}
          animate={animate ? { x: [0, 2.5, 0] } : undefined}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx="21" cy="12" r="5" fill="#FFD166" opacity="0.85" />
          <path
            d="M8 22a5 5 0 0 1 .6-9.96A7 7 0 0 1 22 13.5a4.5 4.5 0 0 1-.5 8.5H8Z"
            fill="#E8F4F0"
            stroke="#8FA3AE"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </motion.g>
      </svg>
    );
  }

  if (condition === 'dry') {
    return (
      <svg {...common}>
        <motion.circle
          cx="16"
          cy="13"
          r="6"
          fill="#F4A261"
          initial={false}
          animate={animate ? { opacity: [0.85, 1, 0.85] } : undefined}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
        {/* Cracked earth below a hot sun. */}
        <path
          d="M4 24h24M11 24l-2 5M17 24l1.5 5M23 24l-1 5"
          stroke="#8B5E3C"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (condition === 'night') {
    return (
      <svg {...common}>
        <path
          d="M23 19.5A9 9 0 0 1 12.5 9a8 8 0 1 0 10.5 10.5Z"
          fill="#1A3C5E"
          stroke="#2A5C8E"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {[[7, 7], [25, 10], [22, 5]].map(([cx, cy], i) => (
          <motion.circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="1.2"
            fill="#FFD166"
            initial={false}
            animate={animate ? { opacity: [0.25, 1, 0.25] } : { opacity: 0.8 }}
            transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.6 }}
          />
        ))}
      </svg>
    );
  }

  // Sunny — rays rotate on a slow 60s cycle, matching the hero sun.
  return (
    <svg {...common}>
      <motion.g
        initial={false}
        animate={animate ? { rotate: 360 } : undefined}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        style={{ transformOrigin: '16px 16px' }}
      >
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * Math.PI) / 4;
          const x1 = 16 + Math.cos(angle) * 9.5;
          const y1 = 16 + Math.sin(angle) * 9.5;
          const x2 = 16 + Math.cos(angle) * 13.5;
          const y2 = 16 + Math.sin(angle) * 13.5;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#F4A261"
              strokeWidth="2"
              strokeLinecap="round"
            />
          );
        })}
      </motion.g>
      <circle cx="16" cy="16" r="7" fill="#FFD166" stroke="#F4A261" strokeWidth="1.6" />
    </svg>
  );
}
