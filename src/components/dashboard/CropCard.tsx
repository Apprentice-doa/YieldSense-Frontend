'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { CropProfile } from '@/types/api';
import SeasonTimeline from '@/components/crops/SeasonTimeline';
import CropGrowthAnimation from '@/components/crops/CropGrowthAnimation';
import AfricanPatternBorder from '@/components/ui/AfricanPatternBorder';
import { cropIcon, cropTypeOf } from '@/lib/constants';
import { seasonProgress, stageForCrop } from '@/lib/weather';
import { formatNumber } from '@/lib/utils';

interface CropCardProps {
  crop: CropProfile;
  areaHa: number;
  yieldScore: number;
  delay?: number;
}

const STAGE_TONE: Record<string, string> = {
  seed: 'bg-earth/12 text-earth',
  seedling: 'bg-savanna/12 text-savanna',
  growing: 'bg-savanna/12 text-savanna',
  mature: 'bg-harvest/20 text-harvest-dark',
  harvest: 'bg-soil/12 text-soil',
};

export default function CropCard({ crop, areaHa, yieldScore, delay = 0 }: CropCardProps) {
  const reduce = useReducedMotion();
  const stage = stageForCrop(crop);
  const progress = seasonProgress(crop);
  const perHa = areaHa > 0 ? crop.average_yield_tons / areaHa : crop.average_yield_tons;

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 15, delay }}
      whileHover={reduce ? undefined : { y: -4 }}
      className="card overflow-hidden"
    >
      <AfricanPatternBorder variant="kente" height={3} opacity={0.8} />

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mist text-xl">
              <span aria-hidden="true">{cropIcon(crop.crop_type)}</span>
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-heading text-base font-bold text-ink">
                {crop.crop_type}
              </h3>
              <span
                className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                  STAGE_TONE[stage] ?? 'bg-mist text-ink-muted'
                }`}
              >
                {stage}
              </span>
            </div>
          </div>

          <CropGrowthAnimation
            size="sm"
            cropType={cropTypeOf(crop.crop_type)}
            stage={stage}
            yieldScore={yieldScore}
            label={`${crop.crop_type} at ${stage} stage`}
          />
        </div>

        <div className="mt-5">
          <SeasonTimeline
            plantingMonth={crop.planting_month}
            harvestMonth={crop.harvest_month}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-ink/5 pt-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-muted">
              Avg yield
            </p>
            <p className="mt-0.5 font-mono text-lg font-bold text-savanna">
              {formatNumber(crop.average_yield_tons, 1)}
              <span className="ml-1 text-[11px] font-medium text-ink-muted">t</span>
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-muted">
              Per hectare
            </p>
            <p className="mt-0.5 font-mono text-lg font-bold text-harvest-dark">
              {formatNumber(perHa, 2)}
              <span className="ml-1 text-[11px] font-medium text-ink-muted">t/ha</span>
            </p>
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px] text-ink-muted">
            <span>Season progress</span>
            <span className="font-mono font-semibold text-ink">{Math.round(progress * 100)}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-mist">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-savanna to-harvest"
              initial={reduce ? false : { width: 0 }}
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration: 1.1, delay: delay + 0.2, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>
    </motion.article>
  );
}
