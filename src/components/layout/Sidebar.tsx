'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronLeft,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  User,
  X,
} from 'lucide-react';

import Logo from '@/components/ui/Logo';
import FarmerAvatar from '@/components/ui/FarmerAvatar';
import WeatherIcon from '@/components/weather/WeatherIcon';
import CropGrowthAnimation from '@/components/crops/CropGrowthAnimation';
import AfricanPatternBorder from '@/components/ui/AfricanPatternBorder';

import { useAuth } from '@/hooks/useAuth';
import { useWeatherState } from '@/hooks/useWeatherState';
import { useTranslation } from '@/hooks/useTranslation';
import { seasonLabel, stageForCrop } from '@/lib/weather';
import { cropTypeOf } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  /** Mobile drawer state. */
  mobileOpen: boolean;
  onCloseMobile: () => void;
  yieldScore?: number;
}

export default function Sidebar({
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
  yieldScore = 0.7,
}: SidebarProps) {
  const pathname = usePathname();
  const { farmer, logout } = useAuth();
  const { t } = useTranslation();
  const { condition, advisory } = useWeatherState(yieldScore);
  const reduce = useReducedMotion();

  const nav = [
    { href: '/dashboard', label: t('nav.dashboard'), Icon: LayoutDashboard },
    { href: '/chat', label: t('nav.chat'), Icon: MessageCircle },
    { href: '/profile', label: t('nav.profile'), Icon: User },
  ];

  const firstCrop = farmer?.crop_profiles?.[0];
  const location = [farmer?.farm_state_region, farmer?.farm_country].filter(Boolean).join(', ');

  const content = (
    <div className="flex h-full flex-col bg-sky text-white">
      <div className={cn('flex items-center gap-2 px-4 pt-5', collapsed ? 'justify-center' : 'justify-between')}>
        {collapsed ? (
          <Logo tone="dark" showWordmark={false} />
        ) : (
          <>
            <Logo tone="dark" />
            <button
              type="button"
              onClick={onToggleCollapsed}
              aria-label="Collapse sidebar"
              className="hidden h-8 w-8 place-items-center rounded-lg text-white/50 transition-colors hover:bg-white/10 hover:text-white lg:grid"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close menu"
              className="grid h-8 w-8 place-items-center rounded-lg text-white/50 hover:bg-white/10 hover:text-white lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {collapsed && (
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label="Expand sidebar"
          className="mx-auto mt-3 hidden h-8 w-8 place-items-center rounded-lg text-white/50 transition-colors hover:bg-white/10 hover:text-white lg:grid"
        >
          <ChevronLeft className="h-4 w-4 rotate-180" />
        </button>
      )}

      {/* Farmer identity. */}
      <div className={cn('mt-6 px-4', collapsed && 'flex justify-center px-2')}>
        <div className={cn('flex items-center gap-3', collapsed && 'flex-col gap-2')}>
          <FarmerAvatar name={farmer?.name} size={collapsed ? 'sm' : 'md'} active />
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-heading text-sm font-bold">{farmer?.name ?? 'Farmer'}</p>
              <p className="truncate text-xs text-white/55">{location || 'Your farm'}</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation. */}
      <nav className="mt-7 flex-1 px-3" aria-label="Main">
        <ul className="space-y-1">
          {nav.map(({ href, label, Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onCloseMobile}
                  aria-current={active ? 'page' : undefined}
                  title={collapsed ? label : undefined}
                  className={cn(
                    'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                    collapsed && 'justify-center px-2',
                    active ? 'bg-white/12 text-white' : 'text-white/65 hover:bg-white/8 hover:text-white',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute inset-y-1 left-0 w-1 rounded-full bg-soil"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  {!collapsed && label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Crop health mini-widget. */}
      {!collapsed && firstCrop && (
        <div className="mx-3 mb-3 rounded-xl bg-white/6 p-3">
          <div className="flex items-center gap-3">
            <CropGrowthAnimation
              size="sm"
              cropType={cropTypeOf(firstCrop.crop_type)}
              stage={stageForCrop(firstCrop)}
              yieldScore={yieldScore}
              label={`${firstCrop.crop_type} growth stage`}
            />
            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold uppercase tracking-wide text-harvest">
                {firstCrop.crop_type}
              </p>
              <p className="text-xs capitalize text-white/60">{stageForCrop(firstCrop)} stage</p>
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/15">
                <motion.div
                  className="h-full rounded-full bg-savanna-light"
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${Math.round(yieldScore * 100)}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Season / weather widget. */}
      <div className={cn('mx-3 mb-3 rounded-xl bg-white/6 p-3', collapsed && 'mx-2 p-2')}>
        <div className={cn('flex items-center gap-3', collapsed && 'justify-center')}>
          <WeatherIcon condition={condition} size={collapsed ? 22 : 28} />
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-heading text-xs font-bold text-white">{seasonLabel()}</p>
              <p className="truncate text-[11px] text-white/55">{advisory}</p>
            </div>
          )}
        </div>
      </div>

      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={logout}
          title={collapsed ? t('nav.logout') : undefined}
          className={cn(
            'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/55 transition-colors hover:bg-soil/20 hover:text-white',
            collapsed && 'justify-center px-2',
          )}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {!collapsed && t('nav.logout')}
        </button>
      </div>

      <AfricanPatternBorder variant="kente" height={3} />
    </div>
  );

  return (
    <>
      {/* Desktop rail. */}
      <motion.aside
        className="fixed inset-y-0 left-0 z-30 hidden lg:block"
        animate={{ width: collapsed ? 76 : 264 }}
        transition={{ type: 'spring', stiffness: 220, damping: 28 }}
      >
        {content}
      </motion.aside>

      {/* Mobile drawer. */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-ink/45 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[264px] lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 32 }}
              role="dialog"
              aria-label="Navigation menu"
            >
              {content}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
