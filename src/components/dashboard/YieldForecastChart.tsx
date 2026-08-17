'use client';

import { motion, useReducedMotion } from 'framer-motion';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { YieldPoint } from '@/lib/yield';
import { cn } from '@/lib/utils';

interface YieldForecastChartProps {
  series: YieldPoint[];
  unit?: string;
  height?: number;
}

/**
 * Predicted vs actual yield. Green is what the farmer harvested, amber is what
 * the model expects — the same colour language used everywhere else.
 */
export default function YieldForecastChart({
  series,
  unit = 't/ha',
  height = 280,
}: YieldForecastChartProps) {
  const reduce = useReducedMotion();

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="fill-actual" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2D6A4F" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#2D6A4F" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="fill-predicted" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F4A261" stopOpacity={0.38} />
              <stop offset="100%" stopColor="#F4A261" stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <CartesianGrid stroke="#1A1A2E" strokeOpacity={0.06} vertical={false} />
          <XAxis
            dataKey="season"
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#5A5A6E', fontSize: 12 }}
            dy={6}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#5A5A6E', fontSize: 12 }}
            width={46}
            tickFormatter={(v: number) => `${v}`}
          />
          <Tooltip
            cursor={{ stroke: '#C8522A', strokeOpacity: 0.25, strokeWidth: 2 }}
            contentStyle={{
              borderRadius: 12,
              border: '1px solid rgba(26,26,46,0.08)',
              boxShadow: '0 12px 40px -16px rgba(26,26,46,0.35)',
              fontSize: 13,
              fontFamily: 'var(--font-body)',
            }}
            formatter={(value: number | string, name: string) => [
              `${Number(value).toFixed(2)} ${unit}`,
              name,
            ]}
          />
          <Legend
            verticalAlign="top"
            align="right"
            height={30}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 12, color: '#5A5A6E' }}
          />

          <Area
            type="monotone"
            dataKey="predicted"
            name="Predicted"
            stroke="#F4A261"
            strokeWidth={2.5}
            fill="url(#fill-predicted)"
            strokeDasharray="6 4"
            dot={{ r: 3, fill: '#F4A261', strokeWidth: 0 }}
            activeDot={{ r: 5 }}
            isAnimationActive={!reduce}
            animationDuration={1400}
            connectNulls
          />
          <Area
            type="monotone"
            dataKey="actual"
            name="Actual"
            stroke="#2D6A4F"
            strokeWidth={2.5}
            fill="url(#fill-actual)"
            dot={{ r: 3, fill: '#2D6A4F', strokeWidth: 0 }}
            activeDot={{ r: 5 }}
            isAnimationActive={!reduce}
            animationDuration={1400}
            animationBegin={220}
            connectNulls
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Shown when the farmer has no crops yet — an invitation, not a dead end. */
export function PlantASeedEmptyState({ className }: { className?: string }) {
  const reduce = useReducedMotion();

  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}>
      <svg width="150" height="120" viewBox="0 0 150 120" fill="none" aria-hidden="true">
        <ellipse cx="75" cy="102" rx="52" ry="10" fill="#8B5E3C" opacity="0.18" />
        <path d="M28 100 Q 75 84 122 100 L122 110 Q 75 118 28 110 Z" fill="#8B5E3C" />

        {/* A hand releasing a seed that sprouts where it lands. */}
        <motion.circle
          cx="75"
          cy="30"
          r="5"
          fill="#F4A261"
          animate={reduce ? { cy: 92 } : { cy: [24, 92, 92], opacity: [1, 1, 0] }}
          transition={reduce ? { duration: 0 } : { duration: 2.6, repeat: Infinity, times: [0, 0.4, 1], ease: 'easeIn' }}
        />
        <motion.path
          d="M75 96 C 72 84, 78 74, 75 62"
          stroke="#2D6A4F"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={reduce ? { pathLength: 1 } : { pathLength: [0, 0, 1, 1, 0] }}
          transition={reduce ? { duration: 0 } : { duration: 2.6, repeat: Infinity, times: [0, 0.4, 0.72, 0.92, 1] }}
        />
        <motion.path
          d="M75 76 Q 90 70 94 80 Q 84 82 75 79 Z"
          fill="#52A07A"
          initial={{ scale: 0 }}
          animate={reduce ? { scale: 1 } : { scale: [0, 0, 1, 1, 0] }}
          transition={reduce ? { duration: 0 } : { duration: 2.6, repeat: Infinity, times: [0, 0.5, 0.78, 0.92, 1] }}
          style={{ transformOrigin: '75px 78px' }}
        />
      </svg>

      <h3 className="mt-4 font-heading text-lg font-bold text-ink">No yield history yet</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-ink/60">
        Add a crop profile with your typical yield and we will start charting your seasons.
      </p>
    </div>
  );
}
