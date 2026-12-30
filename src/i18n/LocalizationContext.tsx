import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {en, type TranslationSchema} from './en';
import {hi} from './hi';
import {
  INDIAN_LANGUAGES,
  LANGUAGE_OVERRIDES,
  VALID_LOCALE_SET,
  type DeepPartial,
  type LanguageOption,
  type Locale,
} from './indianLanguages';

export type {Locale, LanguageOption};
export {INDIAN_LANGUAGES};

export interface BilingualText {
  en: string;
  hi: string;
  [key: string]: string | undefined;
}

interface LocalizationContextValue {
  locale: Locale;
  activeLanguage: LanguageOption;
  setLocale: (next: Locale) => void;
  t: TranslationSchema;
  pick: (value: BilingualText) => string;
}

const STORAGE_KEY = 'bharat_center_locale';

const LocalizationContext = createContext<LocalizationContextValue | null>(null);

function mergeTranslations(
  base: TranslationSchema,
  override?: DeepPartial<TranslationSchema>
): TranslationSchema {
  if (!override) return base;
  const result = {...base} as Record<string, Record<string, string>>;
  for (const sectionKey of Object.keys(base) as Array<keyof TranslationSchema>) {
    const baseSection = base[sectionKey] as Record<string, string>;
    const overrideSection = override[sectionKey] as Record<string, string | undefined> | undefined;
    if (overrideSection && typeof overrideSection === 'object') {
      const mergedSection: Record<string, string> = {...baseSection};
      for (const [k, v] of Object.entries(overrideSection)) {
        if (k in baseSection && typeof v === 'string' && v.trim().length > 0) {
          mergedSection[k] = v;
        }
      }
      result[sectionKey] = mergedSection;
    }
  }
  return result as unknown as TranslationSchema;
}

export const LocalizationProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && VALID_LOCALE_SET.has(saved)) {
        return saved as Locale;
      }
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

  const activeLanguage = useMemo(
    () => INDIAN_LANGUAGES.find((l) => l.code === locale) ?? INDIAN_LANGUAGES[0],
    [locale]
  );

  const t = useMemo<TranslationSchema>(() => {
    if (locale === 'en') return en;
    if (locale === 'hi') return hi;
    return mergeTranslations(en, LANGUAGE_OVERRIDES[locale]);
  }, [locale]);

  const value = useMemo<LocalizationContextValue>(
    () => ({
      locale,
      activeLanguage,
      setLocale: setLocaleState,
      t,
      pick: (bilingual: BilingualText) =>
        bilingual?.[locale] || bilingual?.en || bilingual?.hi || '',
    }),
    [locale, activeLanguage, t]
  );

  return <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>;
};

export function useLocalization() {
  const ctx = useContext(LocalizationContext);
  if (!ctx) throw new Error('useLocalization must be used within LocalizationProvider');
  return ctx;
}
