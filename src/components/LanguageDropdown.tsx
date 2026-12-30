import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Check, ChevronDown, Globe, Search, X} from 'lucide-react';
import {INDIAN_LANGUAGES, useLocalization} from '../i18n/LocalizationContext';

interface LanguageDropdownProps {
  compact?: boolean;
  dark?: boolean;
}

/**
 * Prominent searchable multi-language Indian selector (all 15 supported languages).
 * - In header (`compact = true`): high-contrast pill trigger with globe icon, active language name,
 *   chevron, and right-aligned popover with quick-switch buttons for English / हिन्दी at the top.
 * - In Settings (`compact = false`): full-width selector with the same quick-switch and search.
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
    const focusTimer = window.setTimeout(() => {
      if (window.matchMedia('(min-width: 640px)').matches) {
        searchRef.current?.focus();
      }
    }, 20);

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

  const selectLanguage = (code: typeof locale) => {
    setLocale(code);
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className={compact ? 'relative shrink-0' : 'relative w-full sm:w-80'}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Select language (current: ${activeLanguage.englishName})`}
        className={
          compact
            ? `inline-flex h-10 sm:h-[42px] items-center gap-1.5 sm:gap-2 rounded-full border-2 px-3 sm:px-3.5 text-xs sm:text-[13px] font-bold transition-all whitespace-nowrap cursor-pointer ${
                dark
                  ? 'border-white/35 bg-white/12 text-white shadow-sm hover:bg-white/20 hover:border-white/60'
                  : 'border-[#1D63D8]/45 bg-[#EEF5FF] text-[#0D2554] shadow-[0_2px_10px_-3px_rgba(29,99,216,0.24)] hover:border-[#1D63D8] hover:bg-[#E2EEFF]'
              }`
            : `inline-flex h-11 w-full items-center justify-between gap-2 rounded-xl border-2 px-3.5 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                dark
                  ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                  : 'border-[#1D63D8]/35 bg-white text-[#0D2554] shadow-xs hover:border-[#1D63D8] hover:text-[#1D63D8]'
              }`
        }
      >
        <span className="inline-flex items-center gap-1.5 sm:gap-2 min-w-0">
          <Globe
            strokeWidth={2}
            className={`h-4 w-4 shrink-0 ${dark ? 'text-blue-300' : 'text-[#1D63D8]'}`}
            aria-hidden="true"
          />
          <span
            className={
              compact
                ? 'max-w-[82px] sm:max-w-[132px] truncate leading-none'
                : 'truncate'
            }
          >
            {compact
              ? activeLanguage.nativeName
              : `${activeLanguage.nativeName} (${activeLanguage.englishName})`}
          </span>
          {compact && activeLanguage.code !== 'en' && (
            <span
              className={`hidden md:inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                dark
                  ? 'bg-white/15 text-blue-100'
                  : 'bg-white/90 text-[#1D63D8] border border-[#1D63D8]/20'
              }`}
            >
              {activeLanguage.code}
            </span>
          )}
        </span>
        <ChevronDown
          strokeWidth={2.2}
          className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${dark ? 'text-slate-200' : 'text-[#0D2554]'}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-2 w-[min(18.5rem,calc(100vw-1.5rem))] sm:w-76 rounded-2xl border border-slate-200 bg-white text-[#0F172A] shadow-2xl shadow-slate-900/18 overflow-hidden ${
            compact ? 'right-0' : 'left-0'
          }`}
          role="dialog"
          aria-label="Language selector"
        >
          {/* Search Input */}
          <div className="border-b border-slate-100 p-2.5 bg-slate-50/60">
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
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-7 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#1D63D8] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear language search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Quick-Switch Buttons for English & Hindi */}
            {!query.trim() && (
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {(['en', 'hi'] as const).map((quickCode) => {
                  const isQuickActive = locale === quickCode;
                  const label = quickCode === 'en' ? 'English (EN)' : 'हिन्दी (Hindi)';
                  return (
                    <button
                      key={quickCode}
                      type="button"
                      onClick={() => selectLanguage(quickCode)}
                      className={`inline-flex h-8.5 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-bold transition-all cursor-pointer ${
                        isQuickActive
                          ? 'border-[#1D63D8] bg-[#1D63D8] text-white shadow-xs'
                          : 'border-slate-200 bg-white text-[#0D2554] hover:border-[#1D63D8]/50 hover:bg-[#EEF5FF]'
                      }`}
                    >
                      {isQuickActive && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section label */}
          {!query.trim() && (
            <div className="px-3.5 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-white">
              All Indian Languages ({INDIAN_LANGUAGES.length})
            </div>
          )}

          {/* Scrollable 15-Language List */}
          <ul
            role="listbox"
            aria-label="Supported languages"
            className="max-h-68 overflow-y-auto py-1 divide-y divide-slate-50 bg-white"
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
                      onClick={() => selectLanguage(lang.code)}
                      className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50/90 text-[#1D63D8]'
                          : 'text-[#0F172A] hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2.5">
                        <span
                          className={`inline-flex h-7 min-w-[2.25rem] shrink-0 items-center justify-center rounded-md px-1.5 text-[11px] font-bold ${
                            isSelected
                              ? 'bg-[#1D63D8] text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {lang.shortCode}
                        </span>
                        <div className="min-w-0">
                          <span className="block text-[13px] font-semibold leading-snug truncate">
                            {lang.nativeName}
                          </span>
                          <span className="block text-[11px] text-slate-500 leading-tight">
                            {lang.englishName}
                          </span>
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-[#1D63D8]" aria-hidden="true" />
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
