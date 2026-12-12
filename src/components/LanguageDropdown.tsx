import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Check, ChevronDown, Globe, Search, X} from 'lucide-react';
import {INDIAN_LANGUAGES, useLocalization} from '../i18n/LocalizationContext';

interface LanguageDropdownProps {
  compact?: boolean;
  dark?: boolean;
}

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

  return (
    <div ref={containerRef} className={`relative ${compact ? 'inline-block' : 'w-full sm:w-72'}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Select language (current: ${activeLanguage.englishName})`}
        className={`inline-flex items-center justify-between gap-1.5 border transition-all whitespace-nowrap cursor-pointer ${
          compact
            ? 'h-9 sm:h-10 rounded-full px-3 sm:px-3.5 text-xs font-bold'
            : 'h-11 w-full rounded-xl px-3.5 text-sm font-semibold'
        } ${
          dark
            ? 'border-white/15 bg-white/10 text-white hover:bg-white/20'
            : 'border-[#DCE7F5] bg-white text-[#0D2554] shadow-[0_2px_8px_-3px_rgba(13,37,84,0.12)] hover:border-[#2563EB] hover:text-[#2563EB]'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <Globe
            strokeWidth={1.85}
            className={`h-4 w-4 shrink-0 ${dark ? 'text-blue-300' : 'text-[#0D2554]'}`}
            aria-hidden="true"
          />
          <span className="truncate">
            {compact
              ? activeLanguage.shortCode
              : `${activeLanguage.nativeName} (${activeLanguage.englishName})`}
          </span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${dark ? 'text-slate-300' : 'text-[#0D2554]'}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-2 w-64 rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/12 overflow-hidden ${
            compact ? 'right-0' : 'left-0 w-full sm:w-72'
          }`}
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
                      className={`flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left transition-colors ${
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
