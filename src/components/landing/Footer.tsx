'use client';

import Link from 'next/link';
import Logo from '@/components/ui/Logo';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';
import AfricanPatternBorder from '@/components/ui/AfricanPatternBorder';
import { useTranslation } from '@/hooks/useTranslation';

export default function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-sky text-white">
      {/* Kente strip marks the boundary between the app and its foundation. */}
      <AfricanPatternBorder variant="kente" height={4} />

      <div className="section-pad py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo tone="dark" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
              {t('footer.tagline')}
            </p>
            <div className="mt-5">
              <LanguageSwitcher tone="dark" className="-ml-2.5 inline-block" />
            </div>
          </div>

          <nav aria-label="Product">
            <h2 className="font-heading text-xs font-bold uppercase tracking-widest text-white/45">
              Product
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li><a href="#features" className="transition-colors hover:text-harvest">{t('nav.features')}</a></li>
              <li><a href="#how-it-works" className="transition-colors hover:text-harvest">{t('nav.how')}</a></li>
              <li><Link href="/signup" className="transition-colors hover:text-harvest">{t('nav.signup')}</Link></li>
              <li><Link href="/login" className="transition-colors hover:text-harvest">{t('nav.login')}</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="font-heading text-xs font-bold uppercase tracking-widest text-white/45">
              Built at
            </h2>
            <p className="mt-4 font-heading text-sm font-semibold leading-snug text-white">
              Carnegie Mellon University Africa
            </p>
            <p className="mt-1.5 text-sm text-white/60">Kigali, Rwanda</p>
            <p className="mt-4 text-xs leading-relaxed text-white/45">
              Designed with and for smallholder farmers across sub-Saharan Africa.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row">
          <p>© {year} YieldSense. {t('footer.rights')}</p>
          <p>{t('footer.built')}</p>
        </div>
      </div>
    </footer>
  );
}
