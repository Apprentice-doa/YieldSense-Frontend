'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Droplets, MapPin, Wind } from 'lucide-react';
import WeatherIcon from '@/components/weather/WeatherIcon';
import type { WeatherPayload } from '@/types/api';
import { conditionFromText } from '@/lib/weather';

/**
 * The card rendered when the AI calls `get_weather`. Every field is optional in
 * the payload, so each one is guarded individually.
 */
export default function WeatherCard({ weather }: { weather: WeatherPayload }) {
  const reduce = useReducedMotion();
  const condition = conditionFromText(weather.condition);
  const forecast = Array.isArray(weather.forecast) ? weather.forecast.slice(0, 3) : [];

  return (
    <motion.figure
      initial={reduce ? false : { opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 100, damping: 15 }}
      className="mt-3 overflow-hidden rounded-xl border border-rain/20 bg-gradient-to-br from-rain/8 via-white to-mist"
    >
      <div className="flex items-center gap-4 p-4">
        <WeatherIcon condition={condition} size={52} />

        <div className="min-w-0 flex-1">
          {weather.location && (
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              {weather.location}
            </p>
          )}
          <p className="font-heading text-2xl font-extrabold text-ink">
            {typeof weather.temperature === 'number' ? `${Math.round(weather.temperature)}°C` : '—'}
          </p>
          {weather.condition && (
            <p className="text-[13px] capitalize text-ink/70">{weather.condition}</p>
          )}
        </div>

        <div className="shrink-0 space-y-1 text-right text-[11px] text-ink-muted">
          {typeof weather.humidity === 'number' && (
            <p className="flex items-center justify-end gap-1">
              <Droplets className="h-3 w-3" aria-hidden="true" />
              {Math.round(weather.humidity)}%
            </p>
          )}
          {typeof weather.wind_kph === 'number' && (
            <p className="flex items-center justify-end gap-1">
              <Wind className="h-3 w-3" aria-hidden="true" />
              {Math.round(weather.wind_kph)} kph
            </p>
          )}
          {typeof weather.precipitation_mm === 'number' && (
            <p className="font-semibold text-rain-dark">{weather.precipitation_mm} mm rain</p>
          )}
        </div>
      </div>

      {forecast.length > 0 && (
        <div className="grid grid-cols-3 gap-px border-t border-rain/15 bg-rain/10">
          {forecast.map((day, i) => (
            <div key={`${day.day}-${i}`} className="bg-white/80 px-3 py-2.5 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wide text-ink-muted">
                {day.day}
              </p>
              <div className="my-1 flex justify-center">
                <WeatherIcon condition={conditionFromText(day.condition)} size={22} still />
              </div>
              <p className="font-mono text-[11px] font-semibold text-ink">
                {typeof day.temp_max === 'number' ? `${Math.round(day.temp_max)}°` : '—'}
                {typeof day.temp_min === 'number' && (
                  <span className="ml-1 font-normal text-ink-muted">
                    {Math.round(day.temp_min)}°
                  </span>
                )}
              </p>
            </div>
          ))}
        </div>
      )}
    </motion.figure>
  );
}
