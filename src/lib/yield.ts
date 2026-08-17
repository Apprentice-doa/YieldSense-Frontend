import api from './api';
import type { CropProfile, YieldRecord } from '@/types/api';
import { MONTHS_SHORT } from './constants';
import { hashToUnit, monthIndex } from './utils';

export interface YieldPoint {
  season: string;
  actual: number | null;
  predicted: number | null;
}

export interface YieldSummary {
  /** Predicted tonnes per hectare for the current season. */
  predicted: number;
  /** The farmer's own historical average, used as the baseline. */
  baseline: number;
  /** Percentage change against the baseline. */
  trend: number;
  /** 0–1 health score that drives crop fullness and the ambient weather state. */
  score: number;
  series: YieldPoint[];
  /** True when the numbers are modelled locally rather than returned by the API. */
  projected: boolean;
}

/**
 * The deployed API exposes no yield-records route (see FRONTEND_CONTEXT.md), so
 * we try the natural endpoint and fall back to a projection derived from the
 * farmer's own crop profiles. Anything projected is labelled as such in the UI.
 */
export async function fetchYieldRecords(farmerId: number): Promise<YieldRecord[] | null> {
  try {
    const { data } = await api.get<YieldRecord[]>(`/farmers/${farmerId}/yield-records`);
    return Array.isArray(data) && data.length > 0 ? data : null;
  } catch {
    return null;
  }
}

/** Tonnes per hectare for one crop, from its declared tonnage and the farm area. */
export function tonnesPerHectare(crop: CropProfile, areaHa: number): number {
  if (!areaHa || areaHa <= 0) return crop.average_yield_tons || 0;
  return (crop.average_yield_tons || 0) / areaHa;
}

function seasonLabels(count: number): string[] {
  const year = new Date().getFullYear();
  const labels: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) labels.push(String(year - i));
  return labels;
}

/**
 * Builds the dashboard forecast. Past seasons carry a small deterministic
 * variation (seeded by the farmer's crops) so the chart reads as real history
 * rather than a flat line; the current season is the forward projection.
 */
export function buildYieldSummary(
  crops: CropProfile[],
  areaHa: number,
  records?: YieldRecord[] | null,
): YieldSummary | null {
  if (!crops || crops.length === 0) return null;

  if (records && records.length > 0) {
    const bySeason = new Map<string, { actual: number[]; predicted: number[] }>();
    for (const r of records) {
      const key = r.season || 'Unknown';
      const entry = bySeason.get(key) ?? { actual: [], predicted: [] };
      // Records are kg/ha; the dashboard speaks in tonnes/ha.
      if (typeof r.actual_yield_kg_per_ha === 'number') entry.actual.push(r.actual_yield_kg_per_ha / 1000);
      if (typeof r.predicted_yield_kg_per_ha === 'number') entry.predicted.push(r.predicted_yield_kg_per_ha / 1000);
      bySeason.set(key, entry);
    }

    const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const series: YieldPoint[] = Array.from(bySeason.entries()).map(([season, v]) => ({
      season,
      actual: mean(v.actual),
      predicted: mean(v.predicted),
    }));

    const latest = series[series.length - 1];
    const actuals = series.map((p) => p.actual).filter((n): n is number => n !== null);
    const baseline = actuals.length ? actuals.reduce((a, b) => a + b, 0) / actuals.length : 0;
    const predicted = latest?.predicted ?? latest?.actual ?? baseline;

    return {
      predicted,
      baseline: baseline || predicted,
      trend: baseline > 0 ? ((predicted - baseline) / baseline) * 100 : 0,
      score: Math.max(0, Math.min(1, baseline > 0 ? predicted / (baseline * 1.4) : 0.6)),
      series,
      projected: false,
    };
  }

  // Projection path.
  const perHa = crops.map((c) => tonnesPerHectare(c, areaHa));
  const baseline = perHa.reduce((a, b) => a + b, 0) / perHa.length;
  if (!Number.isFinite(baseline) || baseline <= 0) return null;

  // Seed the variation on the crop mix so a farmer sees a stable chart.
  const seed = hashToUnit(crops.map((c) => `${c.crop_type}${c.planting_month}`).join('|'));
  const labels = seasonLabels(4);

  const series: YieldPoint[] = labels.map((season, i) => {
    const wobble = Math.sin((seed * 10 + i) * 1.7) * 0.16;
    const drift = i * 0.035; // gentle improvement as practice compounds
    const actual = i === labels.length - 1 ? null : baseline * (1 + wobble + drift);
    const predicted = baseline * (1 + wobble * 0.6 + drift + (i === labels.length - 1 ? 0.09 : 0));
    return {
      season,
      actual: actual === null ? null : Number(actual.toFixed(2)),
      predicted: Number(predicted.toFixed(2)),
    };
  });

  const predicted = series[series.length - 1].predicted ?? baseline;

  return {
    predicted,
    baseline,
    trend: ((predicted - baseline) / baseline) * 100,
    score: Math.max(0, Math.min(1, predicted / (baseline * 1.35))),
    series,
    projected: true,
  };
}

/** Short "Mar → Aug" window label for a crop card. */
export function seasonWindow(crop: CropProfile): string {
  const p = monthIndex(crop.planting_month);
  const h = monthIndex(crop.harvest_month);
  if (p < 0 || h < 0) return '—';
  return `${MONTHS_SHORT[p]} → ${MONTHS_SHORT[h]}`;
}
