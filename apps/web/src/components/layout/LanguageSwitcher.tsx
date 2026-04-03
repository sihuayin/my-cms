'use client';

import { useLocaleStore } from '@/stores/localeStore';
import { useTranslations } from '@/i18n/useTranslations';
import { Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

const LOCALES = [
  { value: 'zh', label: '中文' },
  { value: 'en', label: 'EN' },
] as const;

export function LanguageSwitcher({ collapsed }: { collapsed: boolean }) {
  const { locale, setLocale } = useLocaleStore();

  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-1 px-3 py-2">
        <Globe size={20} className="text-gray-500" />
      </div>
    );
  }

  return (
    <div className="px-3 py-2">
      <div className="flex items-center gap-2">
        <Globe size={16} className="text-gray-500" />
        <div className="flex rounded-md border border-gray-300 overflow-hidden">
          {LOCALES.map((l) => (
            <button
              key={l.value}
              onClick={() => setLocale(l.value)}
              className={cn(
                'px-2 py-1 text-xs font-medium transition-colors',
                locale === l.value
                  ? 'bg-primary text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              )}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
