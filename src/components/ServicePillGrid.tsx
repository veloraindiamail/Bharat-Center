import React, {useEffect, useMemo, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {Search, X} from 'lucide-react';
import {type CategorySlug} from '../data/mockCatalogue';
import {getLocalizedCategoryHeading} from '../data/serviceDetailTranslations';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';
import {ServiceCategoryIcon} from './ServiceCategoryIcon';

type ServiceGroupFilter = 'all' | 'identity' | 'finance' | 'travel';

const CATEGORY_GROUP_MAP: Record<CategorySlug, Exclude<ServiceGroupFilter, 'all'>> = {
  'pan-card': 'identity',
  'voter-id': 'identity',
  passport: 'travel',
  'pf-epfo': 'finance',
  gst: 'finance',
};

interface ServicePillGridProps {
  /** Compact mode slightly tightens spacing inside dashboard cards */
  compact?: boolean;
}

/**
 * Scalable Google Pay–style compact pill service directory.
 * Designed to stay effortless and thumb-friendly from 5 MVP categories up to 100+ future services.
 */
export const ServicePillGrid: React.FC<ServicePillGridProps> = ({compact = false}) => {
  const {locale, t, pick} = useLocalization();
  const {serviceCategories} = usePreviewState();
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(urlQuery);
  const [activeGroup, setActiveGroup] = useState<ServiceGroupFilter>('all');

  useEffect(() => {
    if (urlQuery) {
      setQuery(urlQuery);
    }
  }, [urlQuery]);

  const filterPills: Array<{id: ServiceGroupFilter; label: string}> = [
    {id: 'all', label: t.services.filterAll},
    {id: 'identity', label: t.services.filterIdentity},
    {id: 'finance', label: t.services.filterFinance},
    {id: 'travel', label: t.services.filterTravel},
  ];

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return serviceCategories.filter((cat) => {
      if (activeGroup !== 'all' && CATEGORY_GROUP_MAP[cat.slug] !== activeGroup) {
        return false;
      }
      if (!q) return true;
      const searchable = [
        cat.title.en,
        cat.title.hi,
        cat.code,
        cat.slug,
        ...cat.subServices.map((s) => `${s.title.en} ${s.title.hi}`),
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(q);
    });
  }, [query, activeGroup, serviceCategories]);

  return (
    <div className={compact ? 'space-y-3.5' : 'space-y-4'}>
      {/* Sleek Compact Search Bar + Horizontal Scrollable Category Filter Pills */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            strokeWidth={1.85}
            className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.services.searchPlaceholder}
            aria-label="Search supported services"
            className="h-10 w-full rounded-full border border-slate-200 bg-white ps-9.5 pe-9 text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 shadow-xs focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute end-2.5 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter services by category"
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar"
        >
          {filterPills.map((pill) => {
            const active = activeGroup === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setActiveGroup(pill.id)}
                aria-pressed={active}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap active:scale-95 ${
                  active
                    ? 'bg-[#0F172A] text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-400 hover:text-[#2563EB]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Google Pay–Style Pill Service Buttons (2-col mobile, 3/4-col desktop) */}
      {filteredCategories.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-6 text-center space-y-2.5">
          <p className="text-xs sm:text-sm text-slate-600">{t.services.noMatches}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveGroup('all');
            }}
            className="inline-flex items-center rounded-full bg-[#0F172A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors"
          >
            {t.services.resetFilter}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-4 md:gap-3.5">
          {filteredCategories.map((cat) => (
            <Link
              key={cat.id}
              to={`/services/${cat.slug}`}
              className="group flex items-center gap-2.5 sm:gap-3 rounded-full border border-slate-200 bg-white px-3 py-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_4px_12px_-6px_rgba(15,23,42,0.07)] transition-all duration-150 hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-md hover:shadow-blue-600/10 active:scale-95 min-w-0"
            >
              <ServiceCategoryIcon slug={cat.slug} size="pill" />
              <div className="min-w-0 flex-1 pe-1">
                <p className="text-[13px] sm:text-sm font-bold leading-tight text-[#0F172A] group-hover:text-[#2563EB] transition-colors truncate">
                  {getLocalizedCategoryHeading(cat.slug, locale, pick(cat.title))}
                </p>
                <p className="mt-0.5 text-[11px] leading-tight text-slate-500 tabular-nums truncate">
                  {cat.subServices.length} {t.services.optionsLabel}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
