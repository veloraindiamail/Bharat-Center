import React, {useMemo, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Headphones,
  Home,
  Search,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {type CategorySlug} from '../data/mockCatalogue';
import {MOCK_FAQS} from '../data/mockPreviewData';
import {
  getLocalizedCategoryHeading,
  getLocalizedServiceTitle,
} from '../data/serviceDetailTranslations';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';
import {BrandMark} from '../components/BrandMark';
import {ServiceCategoryIcon} from '../components/ServiceCategoryIcon';

interface SearchResultItem {
  id: string;
  categorySlug: CategorySlug;
  categoryTitle: string;
  title: string;
  description: string;
  to: string;
}

/**
 * Clean royal-blue service icons tailored to match the crisp vector aesthetic
 * of the Bharat Center home screen. Every tile routes to an active Bharat Center page.
 */
const ServiceTileVector: React.FC<{id: CategorySlug | 'all-services'}> = ({id}) => {
  switch (id) {
    case 'pan-card':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-11 w-11" aria-hidden="true">
          <rect x="6" y="11" width="36" height="26" rx="4.5" fill="#1D63D8" />
          <text
            x="11"
            y="24"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="800"
            fontSize="8.5"
          >
            PAN
          </text>
          <rect x="29" y="17.5" width="8.5" height="2" rx="1" fill="#BFDBFE" />
          <rect x="29" y="21.5" width="8.5" height="2" rx="1" fill="#BFDBFE" />
          <rect x="29" y="25.5" width="6.5" height="2" rx="1" fill="#BFDBFE" />
          <rect x="11" y="28.5" width="12" height="2.4" rx="1.2" fill="#93C5FD" />
        </svg>
      );

    case 'voter-id':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-11 w-11" aria-hidden="true">
          <rect x="12" y="10" width="24" height="30" rx="4" fill="#1D63D8" />
          <rect x="19" y="6.5" width="10" height="5" rx="2.5" fill="#0D2554" />
          <circle cx="24" cy="21.5" r="4.5" fill="#FFFFFF" />
          <path
            d="M16.5 32.5C17.4 28.9 20.4 27 24 27C27.6 27 30.6 28.9 31.5 32.5"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'gst':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-11 w-11" aria-hidden="true">
          <rect x="11" y="9" width="24" height="30" rx="4" fill="#1D63D8" />
          <text
            x="23"
            y="21.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="800"
            fontSize="8.5"
          >
            GST
          </text>
          <rect x="16" y="25.5" width="11" height="2.2" rx="1.1" fill="#BFDBFE" />
          <rect x="16" y="30" width="8.5" height="2.2" rx="1.1" fill="#BFDBFE" />
          <circle cx="34" cy="34" r="7.5" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
          <path
            d="M30.8 34L33 36.2L37.4 31.8"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'passport':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-11 w-11" aria-hidden="true">
          <circle cx="24" cy="24" r="14" fill="#1D63D8" />
          <ellipse cx="24" cy="24" rx="6.5" ry="13.2" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M10.8 24H37.2" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M13 17.5H35" stroke="#BFDBFE" strokeWidth="1.8" />
          <path d="M13 30.5H35" stroke="#BFDBFE" strokeWidth="1.8" />
          <circle cx="24" cy="10" r="1.5" fill="#1D63D8" />
        </svg>
      );

    case 'pf-epfo':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-11 w-11" aria-hidden="true">
          <path
            d="M24 8L37 13.2V24.5C37 32.5 31.4 38.4 24 41C16.6 38.4 11 32.5 11 24.5V13.2L24 8Z"
            fill="#1D63D8"
          />
          <text
            x="24"
            y="28"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="800"
            fontSize="12"
          >
            PF
          </text>
          <circle cx="35.5" cy="14" r="4" fill="#F5931E" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      );

    case 'all-services':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-11 w-11" aria-hidden="true">
          <rect x="10" y="9" width="24" height="30" rx="4" fill="#1D63D8" />
          <rect x="15" y="16" width="13" height="2.4" rx="1.2" fill="#FFFFFF" />
          <rect x="15" y="21.5" width="10" height="2.4" rx="1.2" fill="#BFDBFE" />
          <rect x="15" y="27" width="8" height="2.4" rx="1.2" fill="#BFDBFE" />
          <path
            d="M27.5 32.5L36.5 23.5L39.5 26.5L30.5 35.5L26.5 36.5L27.5 32.5Z"
            fill="#FFFFFF"
            stroke="#0D2554"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};

export const HomePage: React.FC = () => {
  const {locale, t, pick} = useLocalization();
  const {serviceCategories, orders} = usePreviewState();
  const navigate = useNavigate();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  // Track Application state
  const [trackInput, setTrackInput] = useState('');
  const [trackFeedback, setTrackFeedback] = useState<string | null>(null);

  // FAQ accordion state
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  // Build searchable index across all 5 active categories & 18 active sub-services
  const searchMatches = useMemo<SearchResultItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const results: SearchResultItem[] = [];
    for (const cat of serviceCategories) {
      const catTitle = getLocalizedCategoryHeading(cat.slug, locale, pick(cat.title));
      const catMatch =
        cat.title.en.toLowerCase().includes(q) ||
        cat.title.hi.toLowerCase().includes(q) ||
        catTitle.toLowerCase().includes(q) ||
        cat.slug.toLowerCase().includes(q) ||
        cat.code.toLowerCase().includes(q);

      for (const sub of cat.subServices) {
        if (!sub.active) continue;
        const localizedSubTitle = getLocalizedServiceTitle(sub.id, locale, pick(sub.title));
        const subMatch =
          catMatch ||
          sub.title.en.toLowerCase().includes(q) ||
          sub.title.hi.toLowerCase().includes(q) ||
          localizedSubTitle.toLowerCase().includes(q) ||
          sub.shortDescription.en.toLowerCase().includes(q) ||
          sub.shortDescription.hi.toLowerCase().includes(q) ||
          sub.slug.toLowerCase().includes(q);

        if (subMatch) {
          results.push({
            id: sub.id,
            categorySlug: cat.slug,
            categoryTitle: catTitle,
            title: localizedSubTitle,
            description: pick(sub.shortDescription),
            to: `/services/${cat.slug}/${sub.slug}`,
          });
        }
      }
    }
    return results.slice(0, 6);
  }, [searchQuery, locale, pick, serviceCategories]);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchFocused(false);
    if (!trimmed) {
      navigate('/services');
      return;
    }
    if (searchMatches.length === 1) {
      navigate(searchMatches[0].to);
      return;
    }
    navigate(`/services?q=${encodeURIComponent(trimmed)}`);
  };

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = trackInput.trim().toUpperCase();
    if (!cleaned) {
      setTrackFeedback(t.home.trackEmptyError);
      return;
    }

    const matchedParent = orders.find(
      (order) =>
        order.id.toUpperCase() === cleaned ||
        order.children.some((child) => child.id.toUpperCase() === cleaned)
    );

    if (matchedParent) {
      setTrackFeedback(null);
      const matchedChild = matchedParent.children.find(
        (child) => child.id.toUpperCase() === cleaned
      );
      if (matchedChild) {
        navigate(`/orders/${matchedParent.id}/service/${matchedChild.id}`);
      } else {
        navigate(`/orders/${matchedParent.id}`);
      }
      return;
    }

    setTrackFeedback(
      `${t.home.trackNotFoundPrefix} "${cleaned}". ${t.home.trackNotFoundSuffix}`
    );
  };

  // All 5 real active Bharat Center categories + All Services link (zero invented/dead tiles)
  const popularServiceTiles: {
    id: CategorySlug | 'all-services';
    label: string;
    to: string;
  }[] = [
    {id: 'pan-card', label: t.home.tilePanCard, to: '/services/pan-card'},
    {id: 'voter-id', label: t.home.tileVoterId, to: '/services/voter-id'},
    {id: 'gst', label: t.home.tileGst, to: '/services/gst'},
    {id: 'passport', label: t.home.tilePassport, to: '/services/passport'},
    {id: 'pf-epfo', label: t.home.tilePfEpfo, to: '/services/pf-epfo'},
    {id: 'all-services', label: t.home.tileAllServices, to: '/services'},
  ];

  const processSteps = [
    {num: '1', label: t.home.processStep1},
    {num: '2', label: t.home.processStep2},
    {num: '3', label: t.home.processStep3},
    {num: '4', label: t.home.processStep4},
  ];

  const whyChooseCards = [
    {
      title: t.home.why1Title,
      subtitle: t.home.why1Sub,
      icon: Home,
      iconClass: 'text-[#1D63D8]',
      fillIcon: false,
    },
    {
      title: t.home.why2Title,
      subtitle: t.home.why2Sub,
      icon: ShieldCheck,
      iconClass: 'text-[#16A34A]',
      fillIcon: false,
    },
    {
      title: t.home.why3Title,
      subtitle: t.home.why3Sub,
      icon: Zap,
      iconClass: 'text-[#1D63D8]',
      fillIcon: true,
    },
    {
      title: t.home.why4Title,
      subtitle: t.home.why4Sub,
      icon: Headphones,
      iconClass: 'text-[#1D63D8]',
      fillIcon: false,
    },
  ];

  return (
    <div className="bg-[#F5F8FD] text-[#0D2554]">
      {/* HERO BANNER WITH SKY-BLUE GRADIENT, TRICOLOUR WAVE & TILTED SMARTPHONE */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F2F7FF] via-[#DCEBFF] to-[#BBD8FF]">
        {/* Soft pale-blue Indian heritage dome silhouette in backdrop (strictly architectural) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 220"
          fill="none"
          className="pointer-events-none absolute right-[12%] sm:right-[18%] lg:right-[22%] top-4 h-44 sm:h-64 lg:h-72 w-auto opacity-35 text-[#7CAEEB]"
        >
          <path
            d="M40 220V132H60V108L72 92L84 108V132H112V94C112 64 134 40 160 28C186 40 208 64 208 94V132H236V108L248 92L260 108V132H280V220H40Z"
            fill="currentColor"
          />
          <path
            d="M142 220V154C142 142 150 134 160 134C170 134 178 142 178 154V220H142Z"
            fill="#DCEBFF"
          />
          <path
            d="M84 220V168C84 160 90 154 98 154C106 154 112 160 112 168V220H84Z"
            fill="#DCEBFF"
          />
          <path
            d="M208 220V168C208 160 214 154 222 154C230 154 236 160 236 168V220H208Z"
            fill="#DCEBFF"
          />
        </svg>

        {/* Sweeping Indian Tricolour Ribbon Curve */}
        <svg
          aria-hidden="true"
          viewBox="0 0 700 280"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -right-10 sm:right-0 bottom-4 sm:bottom-6 h-44 sm:h-64 lg:h-72 w-[66%] sm:w-[58%] lg:w-[52%]"
        >
          <path
            d="M10 245C155 155 365 85 700 18L700 84C390 142 185 198 30 264Z"
            fill="#F5931E"
          />
          <path
            d="M26 262C182 194 388 138 700 80L700 138C398 188 200 228 45 272Z"
            fill="#FFFFFF"
          />
          <path
            d="M42 272C198 224 396 184 700 134L700 202C410 234 218 258 62 280Z"
            fill="#16A34A"
          />
        </svg>

        {/* Gentle bottom mist blending hero into page canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#F5F8FD] to-transparent"
        />

        <div className="relative mx-auto max-w-6xl px-4 pt-7 pb-12 sm:px-6 sm:pt-12 sm:pb-16 lg:py-16">
          <div className="grid grid-cols-[1.18fr_0.82fr] lg:grid-cols-12 items-center gap-3 sm:gap-8">
            {/* Left Copy & Deep Navy Pill CTA */}
            <div className="min-w-0 lg:col-span-7 space-y-3 sm:space-y-5 z-10">
              <h1 className="text-[28px] leading-[1.12] font-extrabold tracking-tight text-[#0D2554] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                <span className="block">{t.home.heroLine1}</span>
                <span className="block">{t.home.heroLine2}</span>
                <span className="block text-[#F5931E]">{t.home.heroAccent}</span>
              </h1>

              <p className="max-w-md text-[13px] leading-snug font-medium text-[#1E3A5F] sm:text-lg sm:leading-relaxed">
                {t.home.heroSub}
              </p>

              <div className="pt-1 sm:pt-2">
                <Link
                  to="/services"
                  className="inline-flex min-h-[44px] sm:min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#0D2554] px-5 sm:px-7 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_8px_20px_-6px_rgba(13,37,84,0.45)] hover:bg-[#163675] transition-all whitespace-nowrap"
                >
                  <span>{t.home.primaryCta}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right Visual: Tilted Smartphone Confirmation Card */}
            <div className="relative flex justify-center lg:justify-end lg:col-span-5 z-10">
              <div className="relative w-[132px] sm:w-[196px] lg:w-[224px] rotate-[5deg] transition-transform duration-300 hover:rotate-[2deg]">
                {/* Phone outer bezel */}
                <div className="rounded-[24px] sm:rounded-[32px] bg-gradient-to-b from-[#0F2F6B] to-[#081A3D] p-[6px] sm:p-[9px] shadow-[10px_22px_36px_-12px_rgba(13,37,84,0.42)] ring-1 ring-white/25">
                  {/* Inner crisp white phone screen */}
                  <div className="relative flex flex-col items-center justify-center rounded-[19px] sm:rounded-[24px] bg-gradient-to-b from-white via-[#F9FBFF] to-[#EEF5FF] px-3 py-5 sm:px-5 sm:py-8 text-center">
                    {/* Subtle speaker bar */}
                    <span
                      aria-hidden="true"
                      className="mb-3 sm:mb-5 block h-1 w-9 sm:w-12 rounded-full bg-[#CBD5E1]"
                    />

                    {/* Bharat Center logo inside phone */}
                    <BrandMark className="h-9 w-auto sm:h-11 object-contain" />

                    {/* Vibrant green verified checkmark */}
                    <div className="mt-3 sm:mt-4 flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#22C55E] text-white shadow-[0_6px_16px_-4px_rgba(34,197,94,0.55)]">
                      <Check strokeWidth={3} className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
                    </div>

                    {/* Confirmation copy */}
                    <p className="mt-3 sm:mt-4 text-[12px] sm:text-base font-extrabold leading-tight text-[#0D2554]">
                      {t.home.appSubmittedLine1}
                      <span className="block">{t.home.appSubmittedLine2}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT CONTAINER */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* FLOATING PILL SEARCH BAR */}
        <div className="relative -mt-6 sm:-mt-7 z-20 mx-auto max-w-3xl">
          <form
            onSubmit={handleHeroSearchSubmit}
            role="search"
            aria-label="Search Bharat Center services"
            className="flex items-center gap-2 rounded-full border border-[#DDE8F6] bg-white p-1.5 ps-4 shadow-[0_10px_28px_-8px_rgba(13,37,84,0.16)] focus-within:border-[#1D63D8] focus-within:ring-4 focus-within:ring-[#1D63D8]/10 transition-all"
          >
            <Search
              className="h-5 w-5 shrink-0 text-[#486581]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder={t.home.searchPlaceholder}
              aria-label={t.home.searchPlaceholder}
              className="h-10 sm:h-11 min-w-0 flex-1 bg-transparent text-sm sm:text-base text-[#0D2554] placeholder:text-[#627D98] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-10 sm:h-11 shrink-0 items-center justify-center rounded-full bg-[#0D2554] px-5 sm:px-7 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#163675] transition-colors cursor-pointer"
            >
              {t.home.searchButton}
            </button>
          </form>

          {/* Live Catalogue Search Suggestions */}
          {searchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-xl">
              {searchMatches.length > 0 ? (
                <ul role="listbox" aria-label="Matching services" className="divide-y divide-[#EEF4FC]">
                  {searchMatches.map((item) => (
                    <li key={item.id}>
                      <Link
                        to={item.to}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setSearchFocused(false)}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-[#F5F8FD] transition-colors"
                      >
                        <ServiceCategoryIcon slug={item.categorySlug} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#0D2554] truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#627D98] truncate">
                            {item.categoryTitle} · {item.description}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#1D63D8] rtl:rotate-180" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="px-4 py-3.5 text-sm text-[#486581]">
                  {t.home.noSearchMatch} &ldquo;{searchQuery.trim()}&rdquo;.{' '}
                  <Link
                    to="/services"
                    onMouseDown={(e) => e.preventDefault()}
                    className="font-semibold text-[#1D63D8] hover:underline"
                  >
                    {t.home.browseAllServices}
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* SECTION: POPULAR SERVICES */}
        <section className="pt-7 pb-3 sm:pt-10 sm:pb-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 text-lg sm:text-2xl font-extrabold tracking-tight text-[#0D2554]">
              <span aria-hidden="true" className="h-5 sm:h-6 w-[3.5px] rounded-full bg-[#F5931E]" />
              <span>{t.home.popularServices}</span>
            </h2>
            <Link
              to="/services"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#1D63D8] hover:text-[#0D2554] transition-colors whitespace-nowrap"
            >
              <span>{t.home.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 flex gap-3 overflow-x-auto no-scrollbar pb-2 sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:gap-4 sm:overflow-visible sm:pb-0">
            {popularServiceTiles.map((tile) => (
              <Link
                key={tile.id}
                to={tile.to}
                className="group flex min-w-[84px] sm:min-w-0 shrink-0 sm:shrink flex-col items-center justify-center rounded-2xl border border-[#E6EEF8] bg-white px-2.5 py-3.5 sm:px-4 sm:py-5 text-center shadow-[0_4px_14px_-6px_rgba(13,37,84,0.1)] hover:border-[#93C5FD] hover:-translate-y-0.5 hover:shadow-[0_10px_22px_-10px_rgba(29,99,216,0.22)] transition-all"
              >
                <div className="transition-transform duration-200 group-hover:scale-105">
                  <ServiceTileVector id={tile.id} />
                </div>
                <span className="mt-2 text-xs sm:text-sm font-bold leading-tight text-[#0D2554] group-hover:text-[#1D63D8]">
                  {tile.label}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* SECTION: SIMPLE PROCESS. CLEAR UPDATES. */}
        <section className="py-4 sm:py-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 text-lg sm:text-2xl font-extrabold tracking-tight text-[#0D2554]">
              <span aria-hidden="true" className="h-5 sm:h-6 w-[3.5px] rounded-full bg-[#F5931E]" />
              <span>{t.home.processHeading}</span>
            </h2>
            <Link
              to="/how-it-works"
              className="hidden sm:inline-flex items-center gap-1 text-sm font-bold text-[#1D63D8] hover:text-[#0D2554] transition-colors whitespace-nowrap"
            >
              <span>{t.nav.howItWorks}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 rounded-2xl border border-[#E6EEF8] bg-white px-3 py-5 sm:px-8 sm:py-7 shadow-[0_4px_16px_-6px_rgba(13,37,84,0.08)]">
            <ol className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-start gap-x-1 sm:gap-x-3">
              {processSteps.map((step, idx) => (
                <React.Fragment key={step.num}>
                  <li className="flex flex-col items-center text-center">
                    <span className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#1D63D8] text-xs sm:text-sm font-extrabold text-white shadow-xs tabular-nums">
                      {step.num}
                    </span>
                    <span className="mt-2.5 text-[11px] sm:text-sm font-semibold leading-tight text-[#0D2554] whitespace-pre-line">
                      {step.label}
                    </span>
                  </li>
                  {idx < processSteps.length - 1 && (
                    <li aria-hidden="true" className="flex items-center justify-center pt-2 sm:pt-2.5 text-[#0D2554]/60">
                      <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 rtl:rotate-180" />
                    </li>
                  )}
                </React.Fragment>
              ))}
            </ol>
          </div>
        </section>

        {/* SECTION: WHY CHOOSE BHARAT CENTER? */}
        <section className="py-4 sm:py-6">
          <h2 className="flex items-center gap-2.5 text-lg sm:text-2xl font-extrabold tracking-tight text-[#0D2554]">
            <span aria-hidden="true" className="h-5 sm:h-6 w-[3.5px] rounded-full bg-[#F5931E]" />
            <span>{t.home.whyChooseHeading}</span>
          </h2>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {whyChooseCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="flex flex-col items-center justify-center rounded-2xl border border-[#E6EEF8] bg-white px-3 py-4 sm:px-5 sm:py-6 text-center shadow-[0_4px_14px_-6px_rgba(13,37,84,0.08)]"
                >
                  <Icon
                    strokeWidth={2}
                    fill={card.fillIcon ? 'currentColor' : 'none'}
                    className={`h-7 w-7 sm:h-8 sm:w-8 ${card.iconClass}`}
                    aria-hidden="true"
                  />
                  <h3 className="mt-2.5 text-xs sm:text-base font-extrabold text-[#0D2554]">
                    {card.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-[#486581]">
                    {card.subtitle}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION: TRACK YOUR APPLICATION (DARK NAVY BANNER WITH INLINE WHITE INPUT & SAFFRON BUTTON) */}
        <section id="track-application" className="py-4 sm:py-6 scroll-mt-20">
          <div className="rounded-2xl bg-gradient-to-r from-[#081F4A] via-[#0F2F6B] to-[#092354] px-4 py-4 sm:px-7 sm:py-5 text-white shadow-[0_14px_30px_-10px_rgba(8,31,74,0.45)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-6">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
                  <Search strokeWidth={2.2} className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-xl font-extrabold tracking-tight text-white">
                    {t.home.trackHeading}
                  </h2>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-blue-100/85">
                    {t.home.trackSubtitle}
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleTrackSubmit}
                aria-label={t.home.trackHeading}
                className="flex items-center rounded-full bg-white p-1 ps-4 shadow-sm sm:min-w-[300px] lg:min-w-[340px]"
              >
                <label htmlFor="home-track-order-id" className="sr-only">
                  {t.home.quickTrackPlaceholder}
                </label>
                <input
                  id="home-track-order-id"
                  type="text"
                  dir="ltr"
                  value={trackInput}
                  onChange={(e) => {
                    setTrackInput(e.target.value);
                    if (trackFeedback) setTrackFeedback(null);
                  }}
                  placeholder={t.home.quickTrackPlaceholder}
                  className="h-9 min-w-0 flex-1 bg-transparent font-mono text-xs sm:text-sm font-semibold text-[#0D2554] placeholder:font-sans placeholder:font-medium placeholder:text-[#64748B] focus:outline-none rtl:text-right"
                />
                <button
                  type="submit"
                  className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-[#F5931E] px-5 sm:px-6 text-xs sm:text-sm font-extrabold text-[#0D2554] hover:bg-[#E48312] transition-colors cursor-pointer"
                >
                  {t.home.quickTrackButton}
                </button>
              </form>
            </div>

            {/* Helper footer & link to My Orders */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px] text-blue-100/80">
              <span>{t.home.trackHelper}</span>
              <Link
                to="/orders"
                className="font-semibold text-[#FCD34D] hover:underline whitespace-nowrap"
              >
                {t.home.viewMyOrders}
              </Link>
            </div>

            {trackFeedback && (
              <div
                role="status"
                className="mt-3 rounded-xl bg-white/12 px-3.5 py-2.5 text-xs text-amber-100 border border-white/15"
              >
                {trackFeedback}
              </div>
            )}
          </div>
        </section>

        {/* SECTION: FREQUENTLY ASKED QUESTIONS */}
        <section className="pt-4 pb-10 sm:pt-6 sm:pb-14">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 text-lg sm:text-2xl font-extrabold tracking-tight text-[#0D2554]">
              <span aria-hidden="true" className="h-5 sm:h-6 w-[3.5px] rounded-full bg-[#F5931E]" />
              <span>{t.home.faqPreviewTitle}</span>
            </h2>
            <Link
              to="/faqs"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#1D63D8] hover:text-[#0D2554] transition-colors whitespace-nowrap"
            >
              <span>{t.home.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 space-y-2.5">
            {MOCK_FAQS.map((faq) => {
              const faqKeyMap: Record<string, {q: string; a: string}> = {
                'faq-1': {q: t.faqs.q1, a: t.faqs.a1},
                'faq-2': {q: t.faqs.q2, a: t.faqs.a2},
                'faq-3': {q: t.faqs.q3, a: t.faqs.a3},
                'faq-4': {q: t.faqs.q4, a: t.faqs.a4},
                'faq-5': {q: t.faqs.q5, a: t.faqs.a5},
              };
              const localizedFaq = faqKeyMap[faq.id];
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                    isOpen
                      ? 'border-[#93C5FD] bg-white shadow-[0_6px_20px_-10px_rgba(29,99,216,0.18)]'
                      : 'border-[#E2ECF8] bg-[#EEF4FC]/70 hover:bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-start text-sm sm:text-[15px] font-bold text-[#0D2554] cursor-pointer"
                  >
                    <span>{localizedFaq?.q ?? pick(faq.question)}</span>
                    <ChevronDown
                      className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#1D63D8]' : 'text-[#0D2554]/70'
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="faq-body"
                        initial={{height: 0, opacity: 0}}
                        animate={{height: 'auto', opacity: 1}}
                        exit={{height: 0, opacity: 0}}
                        transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-[#E6EEF8] px-4 py-3.5 sm:px-5 text-xs sm:text-sm leading-relaxed text-[#486581]">
                          {localizedFaq?.a ?? pick(faq.answer)}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
