import type {Locale} from '../i18n/indianLanguages';
import {APPLY_FORM_HI, type ApplyFormLocaleBundle} from './applyFormLocalesHi';
import {APPLY_FORM_LOCALES_A} from './applyFormLocalesA';
import {APPLY_FORM_LOCALES_B} from './applyFormLocalesB';
import {APPLY_FORM_LOCALES_C} from './applyFormLocalesC';
import {APPLY_FORM_LOCALES_D} from './applyFormLocalesD';

const APPLY_FORM_BUNDLES: Partial<Record<Locale, ApplyFormLocaleBundle>> = {
  hi: APPLY_FORM_HI,
  ...APPLY_FORM_LOCALES_A,
  ...APPLY_FORM_LOCALES_B,
  ...APPLY_FORM_LOCALES_C,
  ...APPLY_FORM_LOCALES_D,
};

export function getLocalizedApplyPhrase(text: string, locale: Locale): string {
  if (!text || locale === 'en') return text;
  const trimmed = text.trim();
  const bundle = APPLY_FORM_BUNDLES[locale];
  if (!bundle) return text;
  return bundle.phrases[trimmed] ?? text;
}

export function getLocalizedUploadHint(hint: string | undefined, locale: Locale): string {
  const base = hint?.trim() || 'JPG, PNG, PDF';
  return getLocalizedApplyPhrase(base, locale);
}
