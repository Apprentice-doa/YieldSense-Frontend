'use client';

import { useReducedMotion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ChartPayload } from '@/types/api';
import { normaliseChart } from '@/lib/chartData';

/**
 * Renders the `chart` payload that comes back when the AI calls
 * `get_yield_analytics`. The shape is dynamic, so everything runs through
 * `normaliseChart` and unusable payloads render nothing rather than crashing.
 */
export default function InlineChart({ payload }: { payload?: ChartPayload | null }) {
  const reduce = useReducedMotion();
  const chart = normaliseChart(payload);

  if (!chart) return null;

  const axisProps = {
    tickLine: false,
    axisLine: false,
    tick: { fill: '#5A5A6E', fontSize: 11 },
  };

  const tooltip = (
    <Tooltip
      cursor={{ stroke: '#C8522A', strokeOpacity: 0.2, strokeWidth: 2 }}
      contentStyle={{
        borderRadius: 12,
        border: '1px solid rgba(26,26,46,0.08)',
        fontSize: 12,
        fontFamily: 'var(--font-body)',
      }}
    />
  );

  const legend =
    chart.series.length > 1 ? (
      <Legend verticalAlign="top" align="right" height={26} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
    ) : null;

  const grid = <CartesianGrid stroke="#1A1A2E" strokeOpacity={0.06} vertical={false} />;
  const common = { data: chart.data, margin: { top: 6, right: 8, left: -22, bottom: 0 } };
  const anim = { isAnimationActive: !reduce, animationDuration: 1200 };

  return (
    <figure className="mt-3 w-full rounded-xl border border-ink/8 bg-white/70 p-3">
      <figcaption className="mb-1.5 font-heading text-[13px] font-bold text-ink">
        {chart.title}
        {chart.yLabel && (
          <span className="ml-1.5 text-[11px] font-medium text-ink-muted">({chart.yLabel})</span>
        )}
      </figcaption>

      <div style={{ width: '100%', height: 190 }}>
        <ResponsiveContainer width="100%" height="100%">
          {chart.type === 'bar' ? (
            <BarChart {...common}>
              {grid}
              <XAxis dataKey={chart.xKey} {...axisProps} />
              <YAxis {...axisProps} width={42} />
              {tooltip}
              {legend}
              {chart.series.map((s) => (
                <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[5, 5, 0, 0]} {...anim} />
              ))}
            </BarChart>
          ) : chart.type === 'line' ? (
            <LineChart {...common}>
              {grid}
              <XAxis dataKey={chart.xKey} {...axisProps} />
              <YAxis {...axisProps} width={42} />
              {tooltip}
              {legend}
              {chart.series.map((s) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={2.4}
                  dot={{ r: 3, fill: s.color, strokeWidth: 0 }}
                  connectNulls
                  {...anim}
                />
              ))}
            </LineChart>
          ) : (
            <AreaChart {...common}>
              <defs>
                {chart.series.map((s) => (
                  <linearGradient key={s.key} id={`ic-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={s.color} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
                  </linearGradient>
                ))}
              </defs>
              {grid}
              <XAxis dataKey={chart.xKey} {...axisProps} />
              <YAxis {...axisProps} width={42} />
              {tooltip}
              {legend}
              {chart.series.map((s) => (
                <Area
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={2.4}
                  fill={`url(#ic-${s.key})`}
                  dot={{ r: 3, fill: s.color, strokeWidth: 0 }}
                  connectNulls
                  {...anim}
                />
              ))}
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
