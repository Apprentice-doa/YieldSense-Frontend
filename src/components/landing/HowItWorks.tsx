'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { CloudSunRain, LineChart, Sprout } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import type { MessageKey } from '@/lib/i18n';

const springConfig = { type: 'spring' as const, stiffness: 100, damping: 15 };

const STEPS: Array<{
  icon: typeof Sprout;
  titleKey: MessageKey;
  bodyKey: MessageKey;
  tone: string;
}> = [
  { icon: Sprout, titleKey: 'how.step1.title', bodyKey: 'how.step1.body', tone: 'bg-savanna' },
  { icon: CloudSunRain, titleKey: 'how.step2.title', bodyKey: 'how.step2.body', tone: 'bg-rain' },
  { icon: LineChart, titleKey: 'how.step3.title', bodyKey: 'how.step3.body', tone: 'bg-soil' },
];

export default function HowItWorks() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();

  return (
    <section id="how-it-works" className="relative scroll-mt-20 overflow-hidden bg-mist/50 py-24">
      <div className="soil-grain absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="section-pad relative">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={springConfig}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {t('how.title')}
          </h2>
          <p className="mt-3 text-lg text-ink/65">{t('how.sub')}</p>
        </motion.div>

        <div className="relative mt-16">
          {/* Connecting dotted line, drawn left-to-right as the section enters. */}
          <svg
            className="absolute left-0 right-0 top-9 hidden h-2 w-full md:block"
            viewBox="0 0 1000 2"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.line
              x1="120"
              y1="1"
              x2="880"
              y2="1"
              stroke="#C8522A"
              strokeWidth="2"
              strokeDasharray="7 9"
              strokeLinecap="round"
              opacity="0.45"
              initial={reduce ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 1.4, ease: 'easeInOut' }}
            />
          </svg>

          <ol className="relative grid gap-10 md:grid-cols-3">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.li
                  key={step.titleKey}
                  initial={reduce ? false : { opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ ...springConfig, delay: i * 0.22 }}
                  className="flex flex-col items-center text-center"
                >
                  <div className="relative">
                    <motion.div
                      className={`grid h-[72px] w-[72px] place-items-center rounded-2xl text-white shadow-lift ${step.tone}`}
                      initial={reduce ? false : { scale: 0.8, rotate: -8 }}
                      whileInView={{ scale: 1, rotate: 0 }}
                      viewport={{ once: true }}
                      transition={{ ...springConfig, delay: i * 0.22 + 0.1 }}
                    >
                      <Icon className="h-8 w-8" aria-hidden="true" />
                    </motion.div>
                    <span
                      className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full
                                 border-2 border-mist bg-white font-mono text-xs font-bold text-ink shadow-sm"
                      aria-hidden="true"
                    >
                      {i + 1}
                    </span>
                  </div>

                  <h3 className="mt-5 font-heading text-lg font-bold text-ink">
                    {t(step.titleKey)}
                  </h3>
                  <p className="mt-2 max-w-xs text-[15px] leading-relaxed text-ink/65">
                    {t(step.bodyKey)}
                  </p>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
