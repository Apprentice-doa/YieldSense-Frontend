'use client';

import { useCallback, useEffect, useState } from 'react';
import { useLocaleStore } from '@/store/localeStore';
import { translate, type MessageKey } from '@/lib/i18n';

/**
 * Returns a translator bound to the persisted locale. Renders English on the
 * server and on first paint, then swaps after hydration — this keeps the
 * markup deterministic and avoids a hydration mismatch.
 */
export function useTranslation() {
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  const t = useCallback(
    (key: MessageKey) => translate(hydrated ? locale : 'en', key),
    [hydrated, locale],
  );

  return { t, locale: hydrated ? locale : 'en', setLocale };
}
