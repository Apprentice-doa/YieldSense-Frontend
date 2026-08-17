'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, PlayCircle } from 'lucide-react';
import SavannaScene from './SavannaScene';
import WeatherBadge from '@/components/weather/WeatherBadge';
import CropGrowthAnimation from '@/components/crops/CropGrowthAnimation';
import AfricanPatternBorder from '@/components/ui/AfricanPatternBorder';
import { useTranslation } from '@/hooks/useTranslation';
import { useWeatherStore } from '@/store/weatherStore';
import { conditionForState, weatherAdvisory } from '@/lib/weather';

const springConfig = { type: 'spring' as const, stiffness: 100, damping: 15 };

export default function Hero() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const weatherState = useWeatherStore((s) => s.weatherState);

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.11, delayChildren: 0.12 } },
  };
  const item = {
    hidden: reduce ? {} : { opacity: 0, y: 22 },
    show: { opacity: 1, y: 0, transition: springConfig },
  };

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden pt-16">
      <SavannaScene />

      <div className="section-pad relative z-10 grid w-full items-center gap-12 py-16 lg:grid-cols-[1.15fr_0.85fr]">
        <motion.div variants={container} initial="hidden" animate="show" className="max-w-2xl">
          <motion.div variants={item}>
            <WeatherBadge
              condition={conditionForState(weatherState)}
              label={weatherAdvisory(weatherState)}
              floating
              className="shadow-sm"
            />
          </motion.div>

          <motion.h1
            variants={item}
            className="mt-6 font-heading text-[2.6rem] font-extrabold leading-[1.06] tracking-tight text-ink text-balance sm:text-6xl lg:text-[4.1rem]"
          >
            {t('hero.headline')}
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-5 max-w-xl text-lg leading-relaxed text-ink/70 sm:text-xl"
          >
            {t('hero.sub')}
          </motion.p>

          <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/signup" className="btn-primary group px-7 py-3.5 text-base">
              {t('hero.cta.primary')}
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
            <a href="#how-it-works" className="btn-ghost px-7 py-3.5 text-base">
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              {t('hero.cta.ghost')}
            </a>
          </motion.div>

          {/* Proof strip — grounds the promise in the real user context. */}
          <motion.dl
            variants={item}
            className="mt-10 flex flex-wrap gap-x-8 gap-y-4 border-t border-ink/10 pt-6"
          >
            {[
              { value: '6', label: 'Staple crops modelled' },
              { value: '4', label: 'Languages supported' },
              { value: '<2G', label: 'Bandwidth friendly' },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="font-mono text-2xl font-bold text-savanna">{stat.value}</dt>
                <dd className="text-xs font-medium text-ink-muted">{stat.label}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        {/* Live growth card — the product's core idea, shown rather than told. */}
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ ...springConfig, delay: 0.3 }}
          className="relative mx-auto hidden w-full max-w-sm lg:block"
        >
          <div className="card overflow-hidden bg-white/85 backdrop-blur-md">
            <AfricanPatternBorder variant="kente" height={4} />
            <div className="flex flex-col items-center px-6 pb-6 pt-5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
                Live forecast
              </p>
              <CropGrowthAnimation size="lg" cropType="maize" yieldScore={0.85} loop />
              <div className="mt-2 w-full rounded-xl bg-mist/70 p-4 text-center">
                <p className="font-mono text-3xl font-bold text-savanna">3.4</p>
                <p className="text-xs font-medium text-ink-muted">
                  predicted tonnes / hectare
                </p>
                <p className="mt-2 text-[11px] font-semibold text-harvest-dark">
                  ▲ 12% above your 3-season average
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Scroll cue. */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-6 z-10 flex justify-center"
        animate={reduce ? undefined : { y: [0, 8, 0], opacity: [0.4, 0.9, 0.4] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="h-9 w-5 rounded-full border-2 border-ink/25 p-1">
          <div className="h-1.5 w-full rounded-full bg-ink/35" />
        </div>
      </motion.div>
    </section>
  );
}
