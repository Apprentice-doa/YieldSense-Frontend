'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useWeatherStore } from '@/store/weatherStore';
import { conditionForState, weatherAdvisory, WEATHER_THEMES } from '@/lib/weather';

/**
 * Keeps the ambient weather state in sync with the farmer's crop calendar and
 * exposes everything the badge/canvas need.
 */
export function useWeatherState(yieldScore?: number | null) {
  const crops = useAuthStore((s) => s.farmer?.crop_profiles);
  const weatherState = useWeatherStore((s) => s.weatherState);
  const syncFromCrops = useWeatherStore((s) => s.syncFromCrops);
  const pinWeatherState = useWeatherStore((s) => s.pinWeatherState);

  useEffect(() => {
    syncFromCrops(crops ?? [], yieldScore);
    // Re-derive every 10 minutes so a long session crosses into evening cleanly.
    const id = setInterval(() => syncFromCrops(crops ?? [], yieldScore), 600_000);
    return () => clearInterval(id);
  }, [crops, yieldScore, syncFromCrops]);

  return {
    weatherState,
    condition: conditionForState(weatherState),
    advisory: weatherAdvisory(weatherState),
    theme: WEATHER_THEMES[weatherState],
    setWeatherState: pinWeatherState,
  };
}
