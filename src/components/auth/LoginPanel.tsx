'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import Logo from '@/components/ui/Logo';
import AfricanPatternBorder from '@/components/ui/AfricanPatternBorder';
import TimeOfDayScene, { useTimeOfDay } from './TimeOfDayScene';
import { greetingFor } from '@/lib/weather';

const BODIES = {
  morning: 'The cool hours are the best for field work. Here is where your season stands.',
  afternoon: 'Midday check-in. Your forecast has been keeping watch while you were out.',
  evening: 'The sun is going down. Time to plan tomorrow while today is still fresh.',
  night: 'Late night on the farm. Your dashboard is here whenever you need it.',
} as const;

/** The left half of the login split screen — a sky that matches the real hour. */
export default function LoginPanel() {
  const tod = useTimeOfDay();

  return (
    <aside className="relative hidden overflow-hidden text-white lg:flex lg:flex-col lg:justify-between">
      <TimeOfDayScene />

      <div className="relative z-10 p-10">
        <Logo tone="dark" />
      </div>

      <div className="relative z-10 max-w-md p-10">
        <motion.p
          key={tod}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 15 }}
          className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-harvest"
        >
          {tod}
        </motion.p>

        <motion.h2
          key={`${tod}-greeting`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 15, delay: 0.08 }}
          className="font-heading text-4xl font-extrabold leading-tight text-balance drop-shadow"
        >
          {greetingFor(tod)}
        </motion.h2>

        <p className="mt-4 text-[15px] leading-relaxed text-white/75">{BODIES[tod]}</p>

        <p className="mt-10 text-xs text-white/45">
          Built at Carnegie Mellon University Africa ·{' '}
          <Link href="/" className="underline underline-offset-2 hover:text-harvest">
            Back to home
          </Link>
        </p>
      </div>

      <AfricanPatternBorder variant="kente" height={4} className="relative z-10" />
    </aside>
  );
}
