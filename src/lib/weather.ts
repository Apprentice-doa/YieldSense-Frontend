import type { CropProfile } from '@/types/api';
import type {
  GrowthStage,
  TimeOfDay,
  WeatherCondition,
  WeatherState,
  WeatherTheme,
} from '@/types/weather';
import { MONTHS } from './constants';
import { monthIndex } from './utils';

export type { WeatherState } from '@/types/weather';

/**
 * Derives the ambient weather context from the farmer's crop calendar, falling
 * back to time of day. This drives <WeatherCanvas />, badges and page tints.
 */
export function deriveWeatherState(cropProfiles: CropProfile[] = []): WeatherState {
  const currentMonth = MONTHS[new Date().getMonth()];

  for (const crop of cropProfiles) {
    if (crop.harvest_month === currentMonth) return 'harvest';
    if (crop.planting_month === currentMonth) return 'rainy';
  }

  const hour = new Date().getHours();
  if (hour >= 6 && hour < 9) return 'morning';
  if (hour >= 9 && hour < 17) return 'sunny';
  return 'morning';
}

/** A low predicted yield or low confidence overrides the calendar-based state. */
export function weatherStateForYield(
  base: WeatherState,
  yieldScore?: number | null,
  confidence?: number | null,
): WeatherState {
  if (confidence !== null && confidence !== undefined && confidence < 0.4) return 'storm';
  if (yieldScore !== null && yieldScore !== undefined) {
    if (yieldScore < 0.4) return 'dry';
    if (yieldScore > 0.75 && base !== 'harvest') return 'sunny';
  }
  return base;
}

export function timeOfDay(date = new Date()): TimeOfDay {
  const hour = date.getHours();
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export function greetingFor(tod: TimeOfDay): string {
  switch (tod) {
    case 'morning':
      return 'Good morning, farmer';
    case 'afternoon':
      return 'Good afternoon';
    case 'evening':
      return 'Good evening';
    default:
      return 'Good evening';
  }
}

export const WEATHER_THEMES: Record<WeatherState, WeatherTheme> = {
  sunny: {
    particle: '#FFD166',
    overlay: 'radial-gradient(1200px 600px at 70% -10%, rgba(255,209,102,0.30), transparent 65%)',
    accent: '#F4A261',
    label: 'Sunny',
  },
  rainy: {
    particle: '#4A90D9',
    overlay: 'linear-gradient(180deg, rgba(74,144,217,0.16) 0%, rgba(74,144,217,0.05) 60%, transparent 100%)',
    accent: '#4A90D9',
    label: 'Rainy season',
  },
  dry: {
    particle: '#C8944A',
    overlay: 'radial-gradient(900px 500px at 50% 0%, rgba(200,82,42,0.16), transparent 70%)',
    accent: '#C8522A',
    label: 'Drought risk',
  },
  harvest: {
    particle: '#F4A261',
    overlay: 'radial-gradient(1000px 520px at 30% -5%, rgba(244,162,97,0.28), transparent 68%)',
    accent: '#F4A261',
    label: 'Harvest time',
  },
  storm: {
    particle: '#7A8A99',
    overlay: 'linear-gradient(180deg, rgba(44,62,80,0.22) 0%, rgba(44,62,80,0.06) 70%, transparent 100%)',
    accent: '#2C3E50',
    label: 'Storm advisory',
  },
  morning: {
    particle: '#B9E4D6',
    overlay: 'linear-gradient(180deg, rgba(232,244,240,0.55) 0%, rgba(232,244,240,0.10) 65%, transparent 100%)',
    accent: '#2D6A4F',
    label: 'Morning mist',
  },
};

/** Human sentence shown on the floating advisory badge. */
export function weatherAdvisory(state: WeatherState): string {
  switch (state) {
    case 'rainy':
      return 'Rainy Season Advisory Active';
    case 'harvest':
      return 'Harvest Window Open';
    case 'dry':
      return 'Drought Watch — Conserve Water';
    case 'storm':
      return 'Storm Warning — Low Confidence';
    case 'morning':
      return 'Cool Morning — Good for Field Work';
    default:
      return 'Clear Skies Today';
  }
}

/** Maps the six ambient states onto the four badge/icon conditions. */
export function conditionForState(state: WeatherState): WeatherCondition {
  switch (state) {
    case 'rainy':
      return 'rainy';
    case 'storm':
      return 'storm';
    case 'dry':
      return 'dry';
    case 'morning':
      return 'cloudy';
    default:
      return 'sunny';
  }
}

/** Normalises free-text conditions from the `get_weather` tool. */
export function conditionFromText(text?: string | null): WeatherCondition {
  const t = (text ?? '').toLowerCase();
  if (/(thunder|storm|lightning)/.test(t)) return 'storm';
  if (/(rain|shower|drizzle|wet)/.test(t)) return 'rainy';
  if (/(cloud|overcast|mist|fog|haze)/.test(t)) return 'cloudy';
  if (/(dry|arid|drought|dust)/.test(t)) return 'dry';
  if (/(night|clear night)/.test(t)) return 'night';
  return 'sunny';
}

/**
 * Where a crop sits in its planting → harvest window right now, as 0–1.
 * Handles seasons that wrap across the new year (e.g. Oct → Feb).
 */
export function seasonProgress(crop: CropProfile, now = new Date()): number {
  const plant = monthIndex(crop.planting_month);
  const harvest = monthIndex(crop.harvest_month);
  if (plant < 0 || harvest < 0) return 0;

  const current = now.getMonth();
  const span = harvest >= plant ? harvest - plant : 12 - plant + harvest;
  if (span === 0) return 1;
  const elapsed = current >= plant ? current - plant : 12 - plant + current;
  if (elapsed > span) return 1;
  return Math.min(1, Math.max(0, elapsed / span));
}

/** Growth stage derived from where we are inside the crop's season. */
export function stageForCrop(crop: CropProfile, now = new Date()): GrowthStage {
  const plant = monthIndex(crop.planting_month);
  const current = now.getMonth();
  if (plant < 0) return 'growing';

  const progress = seasonProgress(crop, now);
  const harvest = monthIndex(crop.harvest_month);
  if (current === harvest) return 'harvest';
  if (current === plant) return 'seed';
  if (progress < 0.25) return 'seedling';
  if (progress < 0.7) return 'growing';
  if (progress < 1) return 'mature';
  return 'harvest';
}

/** Coarse label used on the dashboard "Season Status" card. */
export function seasonStatus(crops: CropProfile[] = []): 'Planting' | 'Growing' | 'Harvest' | 'Resting' {
  if (crops.length === 0) return 'Resting';
  const stages = crops.map((c) => stageForCrop(c));
  if (stages.includes('harvest')) return 'Harvest';
  if (stages.includes('seed') || stages.includes('seedling')) return 'Planting';
  if (stages.includes('growing') || stages.includes('mature')) return 'Growing';
  return 'Resting';
}

/**
 * A rough East/West African season label. The backend does not return one, so
 * we infer it from the month — enough for the dashboard badge.
 */
export function seasonLabel(now = new Date()): string {
  const m = now.getMonth();
  const year = now.getFullYear();
  if (m >= 2 && m <= 5) return `Long Rains ${year}`;
  if (m >= 9 && m <= 11) return `Short Rains ${year}`;
  if (m >= 6 && m <= 8) return `Dry Season ${year}`;
  return `Harvest Season ${year}`;
}
