import React, {createContext, useContext, useEffect, useState} from 'react';
import {en, type TranslationSchema} from './en';
import {hi} from './hi';

export type Locale = 'en' | 'hi';

export interface BilingualText {
  en: string;
  hi: string;
}

interface LocalizationContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: TranslationSchema;
  pick: (value: BilingualText) => string;
}

const STORAGE_KEY = 'bharat_center_locale';

const LocalizationContext = createContext<LocalizationContextValue | null>(null);

export const LocalizationProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'hi') return saved;
    } catch {
      // Ignore storage errors in restricted environments
    }
    return 'en';
  });

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage errors
    }
  }, [locale]);

  const value: LocalizationContextValue = {
    locale,
    setLocale: setLocaleState,
    t: locale === 'hi' ? hi : en,
    pick: (bilingual: BilingualText) => bilingual[locale],
  };

  return <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>;
};

export function useLocalization() {
  const ctx = useContext(LocalizationContext);
  if (!ctx) throw new Error('useLocalization must be used within LocalizationProvider');
  return ctx;
}
