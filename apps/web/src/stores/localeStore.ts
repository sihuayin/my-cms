import { create } from 'zustand';
import { Locale } from '@/i18n/translations';

const LOCALE_KEY = 'locale';

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  hydrate: () => void;
  hydrated: boolean;
}

export const useLocaleStore = create<LocaleState>((set, get) => ({
  // Server-side default: always zh
  locale: 'zh',
  hydrated: false,

  setLocale: (locale) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCALE_KEY, locale);
      document.cookie = `${LOCALE_KEY}=${locale};path=/;max-age=31536000`;
    }
    set({ locale });
  },

  // Called after mount to sync from localStorage
  hydrate: () => {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem(LOCALE_KEY) as Locale | null;
    if (stored && (stored === 'zh' || stored === 'en')) {
      set({ locale: stored, hydrated: true });
    } else {
      set({ hydrated: true });
    }
  },
}));
