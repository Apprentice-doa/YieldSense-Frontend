'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Globe } from 'lucide-react';
import { LOCALES, LOCALE_LABELS, type Locale } from '@/lib/i18n';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  /** `dark` sits on the indigo footer/hero; `light` on white surfaces. */
  tone?: 'light' | 'dark';
  className?: string;
}

export default function LanguageSwitcher({ tone = 'light', className }: LanguageSwitcherProps) {
  const { locale, setLocale } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Change language. Current language: ${LOCALE_LABELS[locale].native}`}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors',
          tone === 'dark'
            ? 'text-white/80 hover:bg-white/10 hover:text-white'
            : 'text-ink/70 hover:bg-ink/5 hover:text-ink',
        )}
      >
        <Globe className="h-4 w-4" aria-hidden="true" />
        {LOCALE_LABELS[locale].label}
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-xl border border-ink/10 bg-white p-1 shadow-lift"
          >
            {LOCALES.map((code: Locale) => (
              <li key={code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={locale === code}
                  onClick={() => {
                    setLocale(code);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors',
                    locale === code ? 'bg-mist font-semibold text-savanna' : 'text-ink/80 hover:bg-mist/60',
                  )}
                >
                  <span>
                    {LOCALE_LABELS[code].native}
                    <span className="ml-2 text-[11px] text-ink-muted">{LOCALE_LABELS[code].label}</span>
                  </span>
                  {locale === code && <Check className="h-4 w-4" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
