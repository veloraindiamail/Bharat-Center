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
  isRtl: boolean;
  activeLanguage: LanguageOption;
  setLocale: (next: Locale) => void;
  t: TranslationSchema;
  /** Safe dotted-path lookup with fallback chain: active locale -> en -> hi -> fallback -> key */
  tr: (key: string, fallback?: string) => string;
  pick: (value: BilingualText) => string;
}

const STORAGE_KEY = 'bharat_center_locale';
const RTL_LOCALES = new Set<Locale>(['ur']);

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

function readNestedKey(obj: unknown, path: string): string | undefined {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (!current || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === 'string' && current.trim().length > 0 ? current : undefined;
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

  const isRtl = RTL_LOCALES.has(locale);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage errors
    }
  }, [locale, isRtl]);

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
      isRtl,
      activeLanguage,
      setLocale: setLocaleState,
      t,
      tr: (key: string, fallback?: string) =>
        readNestedKey(t, key) ??
        readNestedKey(en, key) ??
        readNestedKey(hi, key) ??
        fallback ??
        key,
      pick: (bilingual: BilingualText) =>
        bilingual?.[locale] || bilingual?.en || bilingual?.hi || '',
    }),
    [locale, isRtl, activeLanguage, t]
  );

  return <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>;
};

export function useLocalization() {
  const ctx = useContext(LocalizationContext);
  if (!ctx) throw new Error('useLocalization must be used within LocalizationProvider');
  return ctx;
}
