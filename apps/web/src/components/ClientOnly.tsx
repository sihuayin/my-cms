'use client';

import { useLocaleStore } from '@/stores/localeStore';
import { useEffect, useState } from 'react';

/**
 * Prevents hydration mismatches by only rendering children after client mount.
 * On the server and during initial client render, returns null.
 * After mount, renders children with the correct locale from localStorage.
 */
export function ClientOnly({ children }: { children: React.ReactNode }) {
  const hydrate = useLocaleStore((s) => s.hydrate);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    hydrate();
    setMounted(true);
  }, [hydrate]);

  if (!mounted) return null;
  return <>{children}</>;
}
