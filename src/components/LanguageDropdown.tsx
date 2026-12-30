import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Check, ChevronDown, Globe, Search, X} from 'lucide-react';
import {INDIAN_LANGUAGES, useLocalization} from '../i18n/LocalizationContext';

interface LanguageDropdownProps {
  compact?: boolean;
  dark?: boolean;
}

/**
 * - In header (`compact = true`): prominent, high-contrast segmented pill toggle (`EN | हिन्दी`)
 *   for instant 1-tap switching on both desktop and mobile without crowding the logo.
 * - In Settings (`compact = false`): full searchable 15-language Indian selector dropdown.
 */
export const LanguageDropdown: React.FC<LanguageDropdownProps> = ({
  compact = false,
  dark = false,
}) => {
  const {locale, activeLanguage, setLocale} = useLocalization();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setQuery('');
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    const focusTimer = window.setTimeout(() => searchRef.current?.focus(), 20);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INDIAN_LANGUAGES;
    return INDIAN_LANGUAGES.filter(
      (lang) =>
        lang.nativeName.toLowerCase().includes(q) ||
        lang.englishName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q) ||
        lang.shortCode.toLowerCase().includes(q)
    );
  }, [query]);

  // Prominent EN | हिन्दी Segmented Pill Toggle for Headers (Desktop & Mobile)
  if (compact) {
    const isEnglish = locale === 'en';
    const isHindi = locale === 'hi';

    return (
      <div
        role="group"
        aria-label="Language switcher (EN / हिन्दी)"
        className={`inline-flex h-10 sm:h-[42px] items-center rounded-full border-2 p-0.5 transition-all shrink-0 ${
          dark
            ? 'border-white/30 bg-white/10 shadow-inner'
            : 'border-[#1D63D8]/40 bg-[#EEF5FF] shadow-[0_2px_10px_-3px_rgba(29,99,216,0.22)]'
        }`}
      >
        <button
          type="button"
          onClick={() => setLocale('en')}
          aria-pressed={isEnglish}
          className={`inline-flex h-full items-center justify-center rounded-full px-2.5 sm:px-3.5 text-xs sm:text-[13px] font-extrabold tracking-tight transition-all cursor-pointer whitespace-nowrap ${
            isEnglish
              ? dark
                ? 'bg-white text-[#0D2554] shadow-sm'
                : 'bg-[#0D2554] text-white shadow-sm'
              : dark
                ? 'text-slate-200 hover:text-white'
                : 'text-[#0D2554]/80 hover:text-[#0D2554]'
          }`}
        >
          EN
        </button>

        <span
          aria-hidden="true"
          className={`h-4 w-px shrink-0 ${
            dark ? 'bg-white/25' : 'bg-[#1D63D8]/25'
          } ${isEnglish || isHindi ? 'opacity-0' : 'opacity-100'}`}
        />

        <button
          type="button"
          onClick={() => setLocale('hi')}
          aria-pressed={isHindi}
          className={`inline-flex h-full items-center justify-center rounded-full px-2.5 sm:px-3.5 text-xs sm:text-[13px] font-extrabold transition-all cursor-pointer whitespace-nowrap ${
            isHindi
              ? dark
                ? 'bg-white text-[#0D2554] shadow-sm'
                : 'bg-[#1D63D8] text-white shadow-sm'
              : dark
                ? 'text-slate-200 hover:text-white'
                : 'text-[#0D2554]/85 hover:text-[#1D63D8]'
          }`}
        >
          हिन्दी
        </button>
      </div>
    );
  }

  // Full 15-Language Searchable Dropdown (used in Profile & Settings)
  return (
    <div ref={containerRef} className="relative w-full sm:w-72">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Select language (current: ${activeLanguage.englishName})`}
        className={`inline-flex h-11 w-full items-center justify-between gap-2 rounded-xl border-2 px-3.5 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
          dark
            ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
            : 'border-[#1D63D8]/30 bg-white text-[#0D2554] shadow-xs hover:border-[#1D63D8] hover:text-[#1D63D8]'
        }`}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <Globe
            strokeWidth={1.85}
            className={`h-4 w-4 shrink-0 ${dark ? 'text-blue-300' : 'text-[#1D63D8]'}`}
            aria-hidden="true"
          />
          <span className="truncate">
            {`${activeLanguage.nativeName} (${activeLanguage.englishName})`}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${dark ? 'text-slate-300' : 'text-[#0D2554]'}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          className="absolute left-0 z-50 mt-2 w-full sm:w-72 rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/12 overflow-hidden"
          role="dialog"
          aria-label="Language selector"
        >
          {/* Compact Search Bar */}
          <div className="border-b border-slate-100 p-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Indian languages..."
                aria-label="Search languages"
                className="h-8.5 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-7 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear language search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable 15-Language List */}
          <ul
            role="listbox"
            aria-label="Supported languages"
            className="max-h-68 overflow-y-auto py-1.5 divide-y divide-slate-50"
          >
            {filteredLanguages.length === 0 ? (
              <li className="px-3.5 py-4 text-center text-xs text-slate-500">
                No matching language found.
              </li>
            ) : (
              filteredLanguages.map((lang) => {
                const isSelected = lang.code === locale;
                return (
                  <li key={lang.code} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => {
                        setLocale(lang.code);
                        setOpen(false);
                        setQuery('');
                      }}
                      className={`flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50/80 text-[#2563EB]'
                          : 'text-[#0F172A] hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block text-[13px] font-semibold leading-snug truncate">
                          {lang.nativeName}
                        </span>
                        <span className="block text-[11px] text-slate-500 leading-tight">
                          {lang.englishName}
                        </span>
                      </div>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
