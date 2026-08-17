'use client';

import { motion } from 'framer-motion';
import { LandPlot, MapPin, PanelRightClose, PanelRightOpen } from 'lucide-react';

import WeatherIcon from '@/components/weather/WeatherIcon';
import CropGrowthAnimation from '@/components/crops/CropGrowthAnimation';
import AfricanPatternBorder from '@/components/ui/AfricanPatternBorder';
import { useAuth } from '@/hooks/useAuth';
import { useWeatherState } from '@/hooks/useWeatherState';
import { seasonLabel, stageForCrop } from '@/lib/weather';
import { cropIcon, cropTypeOf } from '@/lib/constants';
import { formatNumber, cn } from '@/lib/utils';

interface ContextPanelProps {
  collapsed: boolean;
  onToggle: () => void;
}

/** The right rail: live weather, crop stages and the farm's vital statistics. */
export default function ContextPanel({ collapsed, onToggle }: ContextPanelProps) {
  const { farmer } = useAuth();
  const { condition, advisory, theme } = useWeatherState();

  const crops = farmer?.crop_profiles ?? [];
  const location = [farmer?.farm_state_region, farmer?.farm_country].filter(Boolean).join(', ');

  if (collapsed) {
    return (
      <div className="flex h-full w-14 flex-col items-center gap-3 border-l border-ink/5 bg-white py-4">
        <button
          type="button"
          onClick={onToggle}
          aria-label="Expand context panel"
          className="grid h-9 w-9 place-items-center rounded-xl text-ink-muted transition-colors hover:bg-mist hover:text-ink"
        >
          <PanelRightOpen className="h-4 w-4" />
        </button>
        <div className="mt-2">
          <WeatherIcon condition={condition} size={26} />
        </div>
        {crops.slice(0, 4).map((crop, i) => (
          <span
            key={`${crop.crop_type}-${i}`}
            title={crop.crop_type}
            className="grid h-9 w-9 place-items-center rounded-xl bg-mist text-base"
            aria-label={crop.crop_type}
          >
            <span aria-hidden="true">{cropIcon(crop.crop_type)}</span>
          </span>
        ))}
      </div>
    );
  }

  return (
    <aside
      className="thin-scrollbar flex h-full w-full flex-col overflow-y-auto border-l border-ink/5 bg-white"
      aria-label="Farm context"
    >
      <div className="flex items-center justify-between border-b border-ink/5 px-4 py-3">
        <h2 className="font-heading text-sm font-bold text-ink">Farm context</h2>
        <button
          type="button"
          onClick={onToggle}
          aria-label="Collapse context panel"
          className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-mist hover:text-ink"
        >
          <PanelRightClose className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-4 p-4">
        {/* Weather. */}
        <section className="overflow-hidden rounded-xl border border-ink/8">
          <AfricanPatternBorder variant="geometric" height={3} opacity={0.7} />
          <div
            className="flex items-center gap-3 p-4"
            style={{ background: theme.overlay }}
          >
            <WeatherIcon condition={condition} size={44} />
            <div className="min-w-0">
              <p className="font-heading text-sm font-bold text-ink">{seasonLabel()}</p>
              <p className="text-xs leading-snug text-ink-muted">{advisory}</p>
            </div>
          </div>
        </section>

        {/* Quick stats. */}
        <section className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-mist/60 p-3">
            <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-ink-muted">
              <LandPlot className="h-3 w-3" aria-hidden="true" />
              Farm size
            </p>
            <p className="mt-1 font-mono text-lg font-bold text-savanna">
              {formatNumber(farmer?.area_of_farmland, 2)}
              <span className="ml-1 text-[11px] font-medium text-ink-muted">ha</span>
            </p>
          </div>
          <div className="rounded-xl bg-mist/60 p-3">
            <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-ink-muted">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              Location
            </p>
            <p className="mt-1 truncate text-[13px] font-semibold text-ink" title={location}>
              {location || '—'}
            </p>
          </div>
        </section>

        {/* Crops with growth stage. */}
        <section>
          <h3 className="mb-2 text-[10px] font-bold uppercase tracking-widest text-ink-muted">
            Active crops
          </h3>
          {crops.length === 0 ? (
            <p className="rounded-xl bg-mist/50 p-3 text-xs text-ink-muted">
              No crops on file yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {crops.map((crop, i) => {
                const stage = stageForCrop(crop);
                return (
                  <motion.li
                    key={`${crop.crop_type}-${crop.id ?? i}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 100, damping: 15, delay: i * 0.06 }}
                    className="flex items-center gap-3 rounded-xl border border-ink/6 p-2.5"
                  >
                    <CropGrowthAnimation
                      size="sm"
                      cropType={cropTypeOf(crop.crop_type)}
                      stage={stage}
                      yieldScore={0.75}
                      label={`${crop.crop_type} at ${stage} stage`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-ink">
                        {crop.crop_type}
                      </p>
                      <p className={cn('text-[11px] capitalize', stage === 'harvest' ? 'text-soil' : 'text-savanna')}>
                        {stage} stage
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {crop.planting_month?.slice(0, 3)} → {crop.harvest_month?.slice(0, 3)}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </aside>
  );
}
