import type {CategorySlug} from './mockCatalogue';
import type {Locale} from '../i18n/indianLanguages';
import {SERVICE_DETAIL_LOCALES_A, type RegionalServiceDetailBundle} from './serviceDetailLocalesA';
import {SERVICE_DETAIL_LOCALES_B} from './serviceDetailLocalesB';
import {SERVICE_DETAIL_LOCALES_C} from './serviceDetailLocalesC';
import {SERVICE_DETAIL_LOCALES_D} from './serviceDetailLocalesD';

type RegionalLocale = Exclude<Locale, 'en' | 'hi'>;

const REGIONAL_SERVICE_DETAILS: Record<RegionalLocale, RegionalServiceDetailBundle> = {
  ...SERVICE_DETAIL_LOCALES_A,
  ...SERVICE_DETAIL_LOCALES_B,
  ...SERVICE_DETAIL_LOCALES_C,
  ...SERVICE_DETAIL_LOCALES_D,
};

function getBundle(locale: Locale): RegionalServiceDetailBundle | null {
  if (locale === 'en' || locale === 'hi') return null;
  return REGIONAL_SERVICE_DETAILS[locale] ?? null;
}

export function getLocalizedCategoryHeading(
  slug: CategorySlug,
  locale: Locale,
  fallback: string
): string {
  const bundle = getBundle(locale);
  if (bundle?.categories[slug]) {
    return bundle.categories[slug];
  }
  return fallback;
}

export function getLocalizedServiceTitle(
  serviceId: string,
  locale: Locale,
  fallback: string
): string {
  const bundle = getBundle(locale);
  if (bundle?.titles[serviceId]) {
    return bundle.titles[serviceId];
  }
  return fallback;
}

export function getLocalizedServicePhrase(text: string, locale: Locale): string {
  const bundle = getBundle(locale);
  if (!bundle) return text;
  const trimmed = text.trim();
  return bundle.phrases[trimmed] ?? text;
}
