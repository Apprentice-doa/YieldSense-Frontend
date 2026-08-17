'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Info,
  LandPlot,
  MessageCirclePlus,
  Sprout,
  TrendingUp,
} from 'lucide-react';

import TopBar from '@/components/layout/TopBar';
import StatCard from '@/components/ui/StatCard';
import CropCard from './CropCard';
import YieldForecastChart, { PlantASeedEmptyState } from './YieldForecastChart';
import ConversationPreviewCard from './ConversationPreviewCard';
import YieldScoreRing from '@/components/crops/YieldScoreRing';
import CropGrowthAnimation from '@/components/crops/CropGrowthAnimation';
import AfricanPatternBorder from '@/components/ui/AfricanPatternBorder';

import { useAuth } from '@/hooks/useAuth';
import { useWeatherState } from '@/hooks/useWeatherState';
import { useMobileNav } from '@/components/layout/mobileNavContext';
import { listConversations } from '@/lib/chat';
import { buildYieldSummary, fetchYieldRecords } from '@/lib/yield';
import { seasonStatus } from '@/lib/weather';
import { cropIcon, cropTypeOf } from '@/lib/constants';
import { formatNumber } from '@/lib/utils';
import type { Conversation, YieldRecord } from '@/types/api';

const spring = { type: 'spring' as const, stiffness: 100, damping: 15 };

export default function DashboardView() {
  const { farmer, farmerId } = useAuth();
  const { openMobileNav } = useMobileNav();
  const reduce = useReducedMotion();

  const [records, setRecords] = useState<YieldRecord[] | null>(null);
  const [conversations, setConversations] = useState<Conversation[] | null>(null);
  const [cropIndex, setCropIndex] = useState(0);

  const crops = useMemo(() => farmer?.crop_profiles ?? [], [farmer]);
  const areaHa = farmer?.area_of_farmland ?? 0;

  const summary = useMemo(
    () => buildYieldSummary(crops, areaHa, records),
    [crops, areaHa, records],
  );
  const yieldScore = summary?.score ?? 0.6;

  // Ambient weather follows the forecast, so a weak season darkens the page.
  useWeatherState(yieldScore);

  useEffect(() => {
    if (!farmerId) return;
    void fetchYieldRecords(farmerId).then(setRecords);
    listConversations(farmerId, 'active')
      .then(setConversations)
      .catch(() => setConversations([]));
  }, [farmerId]);

  // "Active Crops" card cycles through the farmer's crop icons.
  useEffect(() => {
    if (crops.length < 2 || reduce) return undefined;
    const id = setInterval(() => setCropIndex((i) => (i + 1) % crops.length), 2600);
    return () => clearInterval(id);
  }, [crops.length, reduce]);

  const status = seasonStatus(crops);
  const recentChats = (conversations ?? []).slice(0, 3);

  return (
    <>
      <TopBar onOpenMobileNav={openMobileNav} yieldScore={yieldScore} />

      <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        {/* Hero stats. */}
        <section aria-label="Farm overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total farm area"
            value={formatNumber(areaHa, 2)}
            unit="ha"
            icon={<LandPlot className="h-4 w-4" />}
            tone="savanna"
            delay={0}
            footer={
              <p className="text-[11px] text-ink-muted">
                ≈ {formatNumber(areaHa * 2.47105, 1)} acres under cultivation
              </p>
            }
          />

          <StatCard
            label="Active crops"
            value={crops.length}
            icon={<Sprout className="h-4 w-4" />}
            tone="soil"
            delay={0.08}
            footer={
              crops.length > 0 ? (
                <div className="flex h-6 items-center gap-2">
                  <motion.span
                    key={cropIndex}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    className="flex items-center gap-1.5 text-[12px] font-semibold text-ink/75"
                  >
                    <span aria-hidden="true">{cropIcon(crops[cropIndex]?.crop_type)}</span>
                    {crops[cropIndex]?.crop_type}
                  </motion.span>
                </div>
              ) : (
                <Link href="/profile" className="text-[11px] font-semibold text-soil hover:underline">
                  Add your first crop →
                </Link>
              )
            }
          />

          <StatCard
            label="Predicted yield"
            value={summary ? formatNumber(summary.predicted, 2) : '—'}
            unit="t/ha"
            icon={<TrendingUp className="h-4 w-4" />}
            tone={
              !summary ? 'harvest' : summary.trend >= 2 ? 'savanna' : summary.trend <= -2 ? 'soil' : 'harvest'
            }
            trend={summary?.trend ?? null}
            delay={0.16}
          />

          <StatCard
            label="Season status"
            value={status}
            icon={<Sprout className="h-4 w-4" />}
            tone="harvest"
            delay={0.24}
            footer={<SeasonStageIndicator status={status} />}
          />
        </section>

        {/* Forecast + score ring. */}
        <section className="mt-6 grid gap-4 lg:grid-cols-[1.65fr_1fr]" aria-label="Yield forecast">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: 0.3 }}
            className="card overflow-hidden"
          >
            <AfricanPatternBorder variant="geometric" height={3} opacity={0.7} />
            <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-0">
              <div>
                <h2 className="font-heading text-lg font-bold text-ink">Yield forecast</h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Predicted against what you actually harvested, in tonnes per hectare.
                </p>
              </div>
              {summary?.projected && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rain/10 px-2.5 py-1 text-[11px] font-semibold text-rain-dark">
                  <Info className="h-3 w-3" aria-hidden="true" />
                  Modelled from your crop profiles
                </span>
              )}
            </div>

            <div className="p-4 pt-2">
              {summary ? (
                <YieldForecastChart series={summary.series} />
              ) : (
                <PlantASeedEmptyState />
              )}
            </div>
          </motion.div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: 0.38 }}
            className="card flex flex-col items-center overflow-hidden p-5"
          >
            <AfricanPatternBorder variant="adinkra" height={3} className="-mx-5 -mt-5 mb-5 w-[calc(100%+2.5rem)]" opacity={0.7} />
            <h2 className="font-heading text-lg font-bold text-ink">This season</h2>
            <p className="mt-0.5 text-center text-xs text-ink-muted">
              Scored against your own three-season baseline.
            </p>

            <div className="my-5">
              {summary ? (
                <YieldScoreRing
                  value={summary.predicted}
                  baseline={summary.baseline}
                  size={160}
                  label="predicted this season"
                />
              ) : (
                <CropGrowthAnimation size="md" stage="seed" cropType="maize" yieldScore={0.2} />
              )}
            </div>

            <div className="w-full space-y-2 border-t border-ink/5 pt-4 text-sm">
              <Row label="Baseline" value={summary ? `${formatNumber(summary.baseline, 2)} t/ha` : '—'} />
              <Row
                label="Change"
                value={summary ? `${summary.trend >= 0 ? '+' : ''}${summary.trend.toFixed(1)}%` : '—'}
                tone={summary && summary.trend >= 0 ? 'text-savanna' : 'text-soil'}
              />
              <Row label="Crops modelled" value={String(crops.length)} />
            </div>
          </motion.div>
        </section>

        {/* Crop profiles. */}
        <section className="mt-8" aria-label="Crop profiles">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-extrabold text-ink">Your crops</h2>
            <Link
              href="/profile"
              className="inline-flex items-center gap-1 text-sm font-semibold text-soil hover:underline"
            >
              Manage
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {crops.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {crops.map((crop, i) => (
                <CropCard
                  key={`${crop.crop_type}-${crop.id ?? i}`}
                  crop={crop}
                  areaHa={areaHa}
                  yieldScore={yieldScore}
                  delay={i * 0.07}
                />
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center">
              <CropGrowthAnimation size="md" stage="seed" cropType="maize" yieldScore={0.3} className="mx-auto" />
              <h3 className="mt-3 font-heading text-lg font-bold text-ink">No crops yet</h3>
              <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink/60">
                Add what you grow and when you grow it to unlock your forecast.
              </p>
              <Link href="/profile" className="btn-primary mt-5">
                Add a crop
              </Link>
            </div>
          )}
        </section>

        {/* Recent conversations. */}
        <section className="mt-8 pb-8" aria-label="Recent conversations">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-extrabold text-ink">Recent conversations</h2>
            <Link href="/chat" className="btn-primary group px-4 py-2 text-sm">
              <MessageCirclePlus
                className="h-4 w-4 transition-transform group-hover:scale-110"
                aria-hidden="true"
              />
              Start new chat
            </Link>
          </div>

          {conversations === null ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="skeleton h-32 rounded-2xl" />
              ))}
            </div>
          ) : recentChats.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recentChats.map((c, i) => (
                <ConversationPreviewCard key={c.external_id} conversation={c} delay={i * 0.07} />
              ))}
            </div>
          ) : (
            <div className="card flex flex-col items-center p-8 text-center">
              <span className="text-3xl" aria-hidden="true">
                🌿
              </span>
              <h3 className="mt-3 font-heading text-lg font-bold text-ink">
                No conversations yet
              </h3>
              <p className="mx-auto mt-1.5 max-w-sm text-sm text-ink/60">
                Ask about planting windows, drought risk or market prices — your advisor already
                knows your farm.
              </p>
              <Link href="/chat" className="btn-secondary mt-5">
                Ask your first question
              </Link>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-muted">{label}</span>
      <span className={`font-mono font-semibold ${tone ?? 'text-ink'}`}>{value}</span>
    </div>
  );
}

/** Three-dot stage rail showing where the farm sits in the season. */
function SeasonStageIndicator({ status }: { status: string }) {
  const reduce = useReducedMotion();
  const stages = ['Planting', 'Growing', 'Harvest'];
  const active = Math.max(0, stages.indexOf(status));

  return (
    <div className="flex items-center gap-1.5">
      {stages.map((stage, i) => (
        <div key={stage} className="flex flex-1 items-center gap-1.5">
          <motion.span
            className={`h-2 w-2 shrink-0 rounded-full ${
              i <= active ? 'bg-harvest' : 'bg-ink/12'
            }`}
            animate={i === active && !reduce ? { scale: [1, 1.4, 1] } : undefined}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          {i < stages.length - 1 && (
            <span className={`h-0.5 flex-1 rounded-full ${i < active ? 'bg-harvest' : 'bg-ink/10'}`} />
          )}
        </div>
      ))}
    </div>
  );
}
