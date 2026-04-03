'use client';

import { useEffect } from 'react';
import { useLocaleStore } from '@/stores/localeStore';

export function LocaleHydrator({ children }: { children: React.ReactNode }) {
  const hydrate = useLocaleStore((s) => s.hydrate);
  const hydrated = useLocaleStore((s) => s.hydrated);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // During SSR and initial client render (before hydrate), use 'zh'.
  // After hydrate, the store will have the real locale from localStorage.
  // The hydration mismatch is avoided because the server always renders 'zh'
  // and the initial client render also uses 'zh' (before useEffect runs).
  return <>{children}</>;
}
