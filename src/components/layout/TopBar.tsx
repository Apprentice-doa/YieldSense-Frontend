'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bell, Menu } from 'lucide-react';

import WeatherBadge from '@/components/weather/WeatherBadge';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';
import FarmerAvatar from '@/components/ui/FarmerAvatar';
import { useAuth } from '@/hooks/useAuth';
import { useWeatherState } from '@/hooks/useWeatherState';
import { seasonLabel } from '@/lib/weather';
import { cn } from '@/lib/utils';

interface TopBarProps {
  onOpenMobileNav: () => void;
  yieldScore?: number;
  /** Overrides the default "Welcome back" greeting. */
  title?: string;
  subtitle?: string;
}

export default function TopBar({ onOpenMobileNav, yieldScore, title, subtitle }: TopBarProps) {
  const { farmer } = useAuth();
  const { condition, advisory } = useWeatherState(yieldScore);
  const reduce = useReducedMotion();
  const [notifOpen, setNotifOpen] = useState(false);

  const firstName = farmer?.name?.split(' ')[0] ?? 'farmer';

  const notifications = buildNotifications(advisory, farmer?.crop_profiles?.[0]?.crop_type);

  return (
    <header className="sticky top-0 z-20 border-b border-ink/5 bg-[#FDFAF6]/88 backdrop-blur-md">
      <div className="flex items-center gap-3 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open menu"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-ink transition-colors hover:bg-ink/5 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="flex items-center gap-1.5 truncate font-heading text-lg font-extrabold text-ink sm:text-xl">
            {title ?? (
              <>
                Welcome back, {firstName}
                <motion.span
                  aria-hidden="true"
                  className="inline-block origin-bottom"
                  animate={reduce ? undefined : { rotate: [0, 14, -8, 10, 0] }}
                  transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
                >
                  🌾
                </motion.span>
              </>
            )}
          </h1>
          <p className="truncate text-xs text-ink-muted">{subtitle ?? seasonLabel()}</p>
        </div>

        <div className="hidden sm:block">
          <WeatherBadge condition={condition} label={advisory} size="sm" />
        </div>

        <LanguageSwitcher />

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label={`Notifications, ${notifications.length} unread`}
            aria-expanded={notifOpen}
            className="relative grid h-10 w-10 place-items-center rounded-xl text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <Bell className="h-5 w-5" />
            {notifications.length > 0 && (
              <span
                className={cn(
                  'absolute right-2 top-2 h-2 w-2 rounded-full bg-soil ring-2 ring-[#FDFAF6]',
                  !reduce && 'animate-pulse-glow',
                )}
                aria-hidden="true"
              />
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setNotifOpen(false)}
                  aria-hidden="true"
                />
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                  className="absolute right-0 z-20 mt-2 w-72 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-lift"
                >
                  <p className="border-b border-ink/5 px-4 py-3 font-heading text-sm font-bold text-ink">
                    Advisories
                  </p>
                  <ul className="max-h-72 overflow-y-auto p-1.5">
                    {notifications.map((n) => (
                      <li key={n.title} className="rounded-xl px-3 py-2.5 hover:bg-mist/60">
                        <p className="text-[13px] font-semibold text-ink">{n.title}</p>
                        <p className="mt-0.5 text-xs leading-snug text-ink-muted">{n.body}</p>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <div className="hidden sm:block">
          <FarmerAvatar name={farmer?.name} size="sm" />
        </div>
      </div>
    </header>
  );
}

/** Advisories are derived from the live season rather than a notifications API. */
function buildNotifications(advisory: string, crop?: string) {
  return [
    {
      title: advisory,
      body: 'Your ambient forecast updated with the current season.',
    },
    {
      title: crop ? `${crop} timeline on track` : 'Add a crop to your profile',
      body: crop
        ? 'Your planting window matches the regional average for this season.'
        : 'Crop profiles unlock yield forecasting and tailored advice.',
    },
    {
      title: 'Ask YieldSense AI',
      body: 'Your advisor knows your farm size, region and crop calendar.',
    },
  ];
}
