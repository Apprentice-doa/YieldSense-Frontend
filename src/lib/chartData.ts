import type { ChartPayload } from '@/types/api';

export interface NormalisedSeries {
  key: string;
  label: string;
  color: string;
}

export interface NormalisedChart {
  type: 'line' | 'area' | 'bar';
  title: string;
  xKey: string;
  xLabel?: string;
  yLabel?: string;
  data: Array<Record<string, string | number | null>>;
  series: NormalisedSeries[];
}

/** Warm palette for chat/dashboard charts — green reads actual, amber predicted. */
const SERIES_COLORS = ['#2D6A4F', '#F4A261', '#4A90D9', '#C8522A', '#8B5E3C'];

function colorFor(key: string, index: number): string {
  const k = key.toLowerCase();
  if (k.includes('actual')) return '#2D6A4F';
  if (k.includes('predict') || k.includes('forecast')) return '#F4A261';
  if (k.includes('rain') || k.includes('water')) return '#4A90D9';
  return SERIES_COLORS[index % SERIES_COLORS.length];
}

function humanise(key: string): string {
  return key
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

/**
 * The backend documents `chart` as a dynamic shape, so we accept the two forms
 * we have seen — a row array, or parallel labels/values arrays — and return a
 * single structure the Recharts renderer can trust. Returns null if unusable.
 */
export function normaliseChart(payload?: ChartPayload | null): NormalisedChart | null {
  if (!payload) return null;

  const type = (['line', 'area', 'bar'].includes(String(payload.type))
    ? payload.type
    : 'area') as NormalisedChart['type'];
  const title = payload.title ?? 'Yield analytics';

  // Form A: labels + values.
  if (Array.isArray(payload.labels) && Array.isArray(payload.values)) {
    const data = payload.labels.map((label, i) => ({
      name: String(label),
      value: Number(payload.values?.[i] ?? 0),
    }));
    return {
      type,
      title,
      xKey: 'name',
      xLabel: payload.x_label,
      yLabel: payload.y_label ?? payload.unit,
      data,
      series: [{ key: 'value', label: payload.y_label ?? 'Value', color: '#2D6A4F' }],
    };
  }

  // Form B: an array of row objects.
  const rows = Array.isArray(payload.data) ? payload.data : null;
  if (!rows || rows.length === 0) return null;

  const keys = Object.keys(rows[0] ?? {});
  if (keys.length === 0) return null;

  // The first non-numeric column is the x axis; everything numeric is a series.
  const xKey =
    keys.find((k) => typeof rows[0][k] === 'string') ??
    keys.find((k) => /month|date|season|year|name|label|period/i.test(k)) ??
    keys[0];

  const declared = Array.isArray(payload.series) ? payload.series : null;
  const series: NormalisedSeries[] = declared
    ? declared.map((s, i) => ({
        key: s.key,
        label: s.label ?? humanise(s.key),
        color: s.color ?? colorFor(s.key, i),
      }))
    : keys
        .filter((k) => k !== xKey && rows.some((r) => typeof r[k] === 'number'))
        .map((k, i) => ({ key: k, label: humanise(k), color: colorFor(k, i) }));

  if (series.length === 0) return null;

  return {
    type,
    title,
    xKey,
    xLabel: payload.x_label,
    yLabel: payload.y_label ?? payload.unit,
    data: rows,
    series,
  };
}
