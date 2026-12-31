import type {TranslationSchema} from './en';
import {LOCALES_PART_1} from './locales/part1';
import {LOCALES_PART_2} from './locales/part2';
import {LOCALES_PART_3} from './locales/part3';
import {LOCALES_PART_4} from './locales/part4';
import {SUPPLEMENT_A} from './locales/supplementA';
import {SUPPLEMENT_B} from './locales/supplementB';
import {FAQS_A} from './locales/faqsA';
import {FAQS_B} from './locales/faqsB';
import {RESET_PASSWORD_A} from './locales/resetPasswordA';
import {RESET_PASSWORD_B} from './locales/resetPasswordB';

export type Locale =
  | 'en'
  | 'hi'
  | 'mr'
  | 'bn'
  | 'ta'
  | 'te'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'pa'
  | 'or'
  | 'as'
  | 'ur'
  | 'mai'
  | 'kok';

export interface LanguageOption {
  code: Locale;
  shortCode: string;
  nativeName: string;
  englishName: string;
}

export const INDIAN_LANGUAGES: LanguageOption[] = [
  {code: 'en', shortCode: 'EN', nativeName: 'English', englishName: 'English'},
  {code: 'hi', shortCode: 'हिं', nativeName: 'हिन्दी', englishName: 'Hindi'},
  {code: 'mr', shortCode: 'मरा', nativeName: 'मराठी', englishName: 'Marathi'},
  {code: 'bn', shortCode: 'বাং', nativeName: 'বাংলা', englishName: 'Bengali'},
  {code: 'ta', shortCode: 'தமி', nativeName: 'தமிழ்', englishName: 'Tamil'},
  {code: 'te', shortCode: 'తెలు', nativeName: 'తెలుగు', englishName: 'Telugu'},
  {code: 'gu', shortCode: 'ગુજ', nativeName: 'ગુજરાતી', englishName: 'Gujarati'},
  {code: 'kn', shortCode: 'ಕನ್ನ', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada'},
  {code: 'ml', shortCode: 'മല', nativeName: 'മലയാളം', englishName: 'Malayalam'},
  {code: 'pa', shortCode: 'ਪੰਜਾ', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi'},
  {code: 'or', shortCode: 'ଓଡ଼ି', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia'},
  {code: 'as', shortCode: 'অস', nativeName: 'অসমীয়া', englishName: 'Assamese'},
  {code: 'ur', shortCode: 'اردو', nativeName: 'اردو', englishName: 'Urdu'},
  {code: 'mai', shortCode: 'मैथि', nativeName: 'मैथिली', englishName: 'Maithili'},
  {code: 'kok', shortCode: 'कोंक', nativeName: 'कोंकणी', englishName: 'Konkani'},
];

export const VALID_LOCALE_SET = new Set<string>(INDIAN_LANGUAGES.map((l) => l.code));

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

function mergeLocaleOverride(
  base: DeepPartial<TranslationSchema>,
  extra?: DeepPartial<TranslationSchema>
): DeepPartial<TranslationSchema> {
  if (!extra) return base;
  const result: Record<string, unknown> = {...base};
  for (const [section, value] of Object.entries(extra)) {
    const prev = result[section];
    if (prev && typeof prev === 'object' && value && typeof value === 'object') {
      result[section] = {...(prev as Record<string, unknown>), ...(value as Record<string, unknown>)};
    } else {
      result[section] = value;
    }
  }
  return result as DeepPartial<TranslationSchema>;
}

const BASE_LOCALES: Partial<Record<Locale, DeepPartial<TranslationSchema>>> = {
  ...LOCALES_PART_1,
  ...LOCALES_PART_2,
  ...LOCALES_PART_3,
  ...LOCALES_PART_4,
};

const SUPPLEMENTS: Partial<Record<Locale, DeepPartial<TranslationSchema>>> = {
  ...SUPPLEMENT_A,
  ...SUPPLEMENT_B,
};

const FAQ_SUPPLEMENTS: Partial<Record<Locale, DeepPartial<TranslationSchema>>> = {
  ...FAQS_A,
  ...FAQS_B,
};

const RESET_PASSWORD_SUPPLEMENTS: Partial<Record<Locale, DeepPartial<TranslationSchema>>> = {
  ...RESET_PASSWORD_A,
  ...RESET_PASSWORD_B,
};

/**
 * Combined regional translations across all 13 additional Indian languages.
 * Deep-merged onto English defaults inside LocalizationContext so zero keys break.
 */
export const LANGUAGE_OVERRIDES: Partial<Record<Locale, DeepPartial<TranslationSchema>>> =
  Object.fromEntries(
    Object.entries(BASE_LOCALES).map(([code, override]) => {
      const loc = code as Locale;
      const withSupp = override ? mergeLocaleOverride(override, SUPPLEMENTS[loc]) : override;
      const withFaqs = withSupp ? mergeLocaleOverride(withSupp, FAQ_SUPPLEMENTS[loc]) : withSupp;
      return [
        code,
        withFaqs ? mergeLocaleOverride(withFaqs, RESET_PASSWORD_SUPPLEMENTS[loc]) : withFaqs,
      ];
    })
  ) as Partial<Record<Locale, DeepPartial<TranslationSchema>>>;
