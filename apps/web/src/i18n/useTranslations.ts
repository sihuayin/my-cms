import { useCallback } from 'react';
import { useLocaleStore } from '@/stores/localeStore';
import { translations } from './translations';

function getNestedValue(obj: any, path: string): string {
  return path.split('.').reduce((current, key) => current?.[key], obj) ?? path;
}

export function useTranslations() {
  const locale = useLocaleStore((s) => s.locale);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const dict = translations[locale] ?? translations['zh'];
      const value = getNestedValue(dict, key);
      if (!params) return value;
      return Object.entries(params).reduce(
        (str, [k, v]) => str.replace(new RegExp(`{{${k}}}`, 'g'), String(v)),
        value
      );
    },
    [locale]
  );

  return { t, locale };
}
