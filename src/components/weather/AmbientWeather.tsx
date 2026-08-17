'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { useWeatherStore } from '@/store/weatherStore';
import { useAuthStore } from '@/store/authStore';
import { deriveWeatherState, WEATHER_THEMES } from '@/lib/weather';

// Canvas is client-only and never needed for first paint — keep it out of the
// initial bundle so the page is usable on a slow connection first.
const WeatherCanvas = dynamic(() => import('./WeatherCanvas'), { ssr: false });

/**
 * Mounts the global particle field and publishes the active accent colour as a
 * CSS variable so any surface can tint itself with the current season.
 */
export default function AmbientWeather() {
  const weatherState = useWeatherStore((s) => s.weatherState);
  const setWeatherState = useWeatherStore((s) => s.setWeatherState);
  const pinned = useWeatherStore((s) => s.pinned);
  const crops = useAuthStore((s) => s.farmer?.crop_profiles);

  // Seed the state on first client render — the server has no clock context.
  useEffect(() => {
    if (pinned) return;
    setWeatherState(deriveWeatherState(crops ?? []));
  }, [crops, pinned, setWeatherState]);

  useEffect(() => {
    const theme = WEATHER_THEMES[weatherState];
    document.documentElement.style.setProperty('--weather-accent', theme.accent);
  }, [weatherState]);

  return <WeatherCanvas weatherState={weatherState} intensity={0.9} />;
}
