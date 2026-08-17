'use client';

import { motion, useReducedMotion } from 'framer-motion';
import CropGrowthAnimation from '@/components/crops/CropGrowthAnimation';
import WeatherIcon from '@/components/weather/WeatherIcon';
import AfricanPatternBorder, { type PatternVariant } from '@/components/ui/AfricanPatternBorder';
import { useTranslation } from '@/hooks/useTranslation';
import type { MessageKey } from '@/lib/i18n';

const springConfig = { type: 'spring' as const, stiffness: 100, damping: 15 };

interface FeatureDef {
  id: string;
  titleKey: MessageKey;
  bodyKey: MessageKey;
  pattern: PatternVariant;
  accent: string;
}

const FEATURES: FeatureDef[] = [
  { id: 'yield', titleKey: 'features.yield.title', bodyKey: 'features.yield.body', pattern: 'kente', accent: 'text-savanna' },
  { id: 'weather', titleKey: 'features.weather.title', bodyKey: 'features.weather.body', pattern: 'geometric', accent: 'text-rain-dark' },
  { id: 'chat', titleKey: 'features.chat.title', bodyKey: 'features.chat.body', pattern: 'adinkra', accent: 'text-soil' },
];

export default function Features() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();

  return (
    <section id="features" className="relative scroll-mt-20 bg-[#FDFAF6] py-24">
      <div className="section-pad">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={springConfig}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {t('features.title')}
          </h2>
          <p className="mt-3 text-lg text-ink/65">{t('features.sub')}</p>
        </motion.div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {FEATURES.map((feature, i) => (
            <motion.article
              key={feature.id}
              initial={reduce ? false : { opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ ...springConfig, delay: i * 0.12 }}
              whileHover={reduce ? undefined : { y: -6 }}
              className="card group flex flex-col overflow-hidden"
            >
              <AfricanPatternBorder variant={feature.pattern} height={4} />
              <div className="flex flex-1 flex-col p-7">
                <div className="mb-5 grid h-28 place-items-center">
                  <FeatureVisual id={feature.id} />
                </div>
                <h3 className="font-heading text-xl font-bold text-ink">{t(feature.titleKey)}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-ink/65">
                  {t(feature.bodyKey)}
                </p>
              </div>
              <AfricanPatternBorder variant={feature.pattern} height={2} opacity={0.35} />
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Each card's animated icon: growth, a weather toggle, and a typing bubble. */
function FeatureVisual({ id }: { id: string }) {
  const reduce = useReducedMotion();

  if (id === 'yield') {
    return <CropGrowthAnimation size="md" cropType="maize" yieldScore={0.9} loop cycleDuration={9} />;
  }

  if (id === 'weather') {
    return (
      <div className="relative grid h-full w-full place-items-center">
        {/* Sun and rain cross-fade — the advisory toggling with the season. */}
        <motion.div
          className="absolute"
          animate={reduce ? { opacity: 1 } : { opacity: [1, 1, 0, 0, 1] }}
          transition={{ duration: 6, repeat: Infinity, times: [0, 0.4, 0.5, 0.9, 1] }}
        >
          <WeatherIcon condition="sunny" size={76} />
        </motion.div>
        <motion.div
          className="absolute"
          animate={reduce ? { opacity: 0 } : { opacity: [0, 0, 1, 1, 0] }}
          transition={{ duration: 6, repeat: Infinity, times: [0, 0.4, 0.5, 0.9, 1] }}
        >
          <WeatherIcon condition="rainy" size={76} />
        </motion.div>
      </div>
    );
  }

  // Chat bubble with a seedling typing indicator.
  return (
    <div className="flex w-full flex-col gap-2 px-4">
      <motion.div
        initial={reduce ? false : { opacity: 0, x: 16 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ ...springConfig, delay: 0.15 }}
        className="ml-auto max-w-[78%] rounded-2xl rounded-br-md bg-soil px-3.5 py-2 text-xs text-white"
      >
        When should I plant?
      </motion.div>
      <div className="flex max-w-[70%] items-center gap-2 rounded-2xl rounded-bl-md bg-mist px-3.5 py-2.5">
        <span className="text-sm" aria-hidden="true">
          🌿
        </span>
        <span className="flex items-end gap-1" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-1 rounded-full bg-savanna"
              animate={reduce ? { height: 8 } : { height: [4, 11, 4] }}
              transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.16, ease: 'easeInOut' }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
