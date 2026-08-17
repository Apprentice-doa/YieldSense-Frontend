'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';

export default function LandingNav() {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const accessToken = useAuthStore((s) => s.accessToken);
  const hydrated = useAuthStore((s) => s.hydrated);
  const signedIn = hydrated && Boolean(accessToken);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '#features', label: t('nav.features') },
    { href: '#how-it-works', label: t('nav.how') },
  ];

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        scrolled ? 'border-b border-ink/5 bg-[#FFF8EC]/85 backdrop-blur-md' : 'bg-transparent',
      )}
    >
      <nav className="section-pad flex h-16 items-center justify-between gap-4" aria-label="Main">
        <Logo />

        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              {link.label}
            </a>
          ))}
          <LanguageSwitcher className="ml-1" />
          {signedIn ? (
            <Link href="/dashboard" className="btn-primary ml-2 px-4 py-2 text-sm">
              {t('nav.dashboard')}
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="ml-1 rounded-lg px-3 py-2 text-sm font-semibold text-ink/80 transition-colors hover:text-soil"
              >
                {t('nav.login')}
              </Link>
              <Link href="/signup" className="btn-primary ml-1 px-4 py-2 text-sm">
                {t('nav.signup')}
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="grid h-10 w-10 place-items-center rounded-lg text-ink transition-colors hover:bg-ink/5"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="overflow-hidden border-t border-ink/5 bg-[#FFF8EC]/95 backdrop-blur-md md:hidden"
          >
            <div className="section-pad flex flex-col gap-1 py-4">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink/80 hover:bg-ink/5"
                >
                  {link.label}
                </a>
              ))}
              {signedIn ? (
                <Link href="/dashboard" className="btn-primary mt-2 w-full">
                  {t('nav.dashboard')}
                </Link>
              ) : (
                <>
                  <Link href="/login" className="btn-ghost mt-2 w-full">
                    {t('nav.login')}
                  </Link>
                  <Link href="/signup" className="btn-primary mt-1 w-full">
                    {t('nav.signup')}
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
