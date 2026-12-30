import React, {useEffect, useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Check,
  Clock,
  Copy,
  CreditCard,
  Download,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  KeyRound,
  MapPin,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  SquarePen,
  UserPlus,
  Wallet,
} from 'lucide-react';
import {type CategorySlug} from '../data/mockCatalogue';
import {SERVICE_DETAIL_CONTENT} from '../data/serviceDetailContent';
import {
  getLocalizedCategoryHeading,
  getLocalizedServicePhrase,
  getLocalizedServiceTitle,
} from '../data/serviceDetailTranslations';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';
import {ServicePillGrid} from '../components/ServicePillGrid';

export const ServicesDirectoryPage: React.FC = () => {
  const {t} = useLocalization();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:py-12 sm:px-6">
      <div className="max-w-3xl">
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
          {t.services.pageTitle}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">{t.services.pageSubtitle}</p>
      </div>

      {/* Compact Google Pay–Style Pill Directory with Search & Category Filters */}
      <div className="mt-7">
        <ServicePillGrid />
      </div>
    </div>
  );
};

const CATEGORY_HEADING_TITLES: Record<CategorySlug, string> = {
  'pan-card': 'PAN Card Services',
  'voter-id': 'Voter ID Services',
  passport: 'Passport Services',
  'pf-epfo': 'PF / EPFO Services',
  gst: 'GST Services',
};

type BadgeTone = 'blue' | 'amber' | 'teal' | 'purple';

const BADGE_TONE_STYLES: Record<BadgeTone, {circle: string; tagText: string}> = {
  blue: {circle: 'bg-[#1D63D8]', tagText: 'text-[#1D63D8]'},
  amber: {circle: 'bg-[#E58A13]', tagText: 'text-[#C87209]'},
  teal: {circle: 'bg-[#0F9D7A]', tagText: 'text-[#0D8A6B]'},
  purple: {circle: 'bg-[#9333EA]', tagText: 'text-[#7E22CE]'},
};

interface SubServiceRowVisual {
  tag: string;
  tone: BadgeTone;
  icon: React.ComponentType<{className?: string}>;
  compactTitleEn?: string;
  compactSubtitleEn: string;
  footerOverrideEn?: string;
}

const SUB_SERVICE_ROW_VISUALS: Record<string, SubServiceRowVisual> = {
  // PAN Card
  'srv-pan-new': {
    tag: 'New PAN',
    tone: 'blue',
    icon: CreditCard,
    compactTitleEn: 'Apply New PAN Card',
    compactSubtitleEn: 'For first-time individual applicants',
  },
  'srv-pan-correction': {
    tag: 'Update',
    tone: 'amber',
    icon: SquarePen,
    compactTitleEn: 'Correction / Update PAN',
    compactSubtitleEn: "Name, DOB, Father's Name, Photo, Sign",
  },
  'srv-pan-reprint': {
    tag: 'Reprint',
    tone: 'teal',
    icon: Copy,
    compactTitleEn: 'Reprint / Lost PAN Card',
    compactSubtitleEn: 'Get physical card reprint or duplicate',
  },
  'srv-pan-download': {
    tag: 'e-PAN',
    tone: 'purple',
    icon: Download,
    compactTitleEn: 'Instant e-PAN Download',
    compactSubtitleEn: 'Download digital copy directly via Aadhaar',
    footerOverrideEn: 'Instant delivery',
  },

  // Voter ID
  'srv-voter-new': {
    tag: 'New ID',
    tone: 'blue',
    icon: UserPlus,
    compactTitleEn: 'New Voter Registration',
    compactSubtitleEn: 'Form 6 enrolment for citizens aged 18+',
  },
  'srv-voter-correction': {
    tag: 'Update',
    tone: 'amber',
    icon: SquarePen,
    compactTitleEn: 'Voter ID Correction',
    compactSubtitleEn: "Name, DOB, Gender, Relative's Name, Photo",
  },
  'srv-voter-shift': {
    tag: 'Transfer',
    tone: 'teal',
    icon: MapPin,
    compactTitleEn: 'Address / Constituency Shift',
    compactSubtitleEn: 'Update address or move constituency via Form 8',
  },
  'srv-voter-download': {
    tag: 'e-EPIC',
    tone: 'purple',
    icon: Download,
    compactTitleEn: 'e-EPIC Digital Download',
    compactSubtitleEn: 'Download official digital Voter ID PDF copy',
    footerOverrideEn: 'Digital PDF delivery',
  },

  // Passport
  'srv-pass-new': {
    tag: 'Fresh',
    tone: 'blue',
    icon: BookOpen,
    compactTitleEn: 'Apply New Passport',
    compactSubtitleEn: 'Fresh application, ECR check & PSK guidance',
  },
  'srv-pass-reissue': {
    tag: 'Reissue',
    tone: 'amber',
    icon: RefreshCw,
    compactTitleEn: 'Passport Reissue / Renewal',
    compactSubtitleEn: 'Expiring, pages full, address or lost card',
  },
  'srv-pass-appt': {
    tag: 'Booking',
    tone: 'teal',
    icon: CalendarCheck,
    compactTitleEn: 'PSK Appointment Booking',
    compactSubtitleEn: 'Check slots & schedule or reschedule visit',
  },

  // PF / EPFO
  'srv-pf-withdrawal': {
    tag: 'Withdraw',
    tone: 'blue',
    icon: Wallet,
    compactTitleEn: 'PF Withdrawal Claim',
    compactSubtitleEn: 'EPF Advance (Form 31) or final settlement',
  },
  'srv-pf-kyc': {
    tag: 'KYC',
    tone: 'amber',
    icon: ShieldCheck,
    compactTitleEn: 'PF KYC Update',
    compactSubtitleEn: 'Link Bank account, PAN, or Aadhaar on EPFO',
  },
  'srv-pf-uan': {
    tag: 'UAN',
    tone: 'teal',
    icon: KeyRound,
    compactTitleEn: 'UAN Activation & Support',
    compactSubtitleEn: 'Activate UAN, password reset & passbook help',
  },

  // GST
  'srv-gst-reg': {
    tag: 'Register',
    tone: 'blue',
    icon: FilePlus2,
    compactTitleEn: 'New GST Registration',
    compactSubtitleEn: 'GST REG-01 filing for proprietors & businesses',
  },
  'srv-gst-return': {
    tag: 'Returns',
    tone: 'amber',
    icon: FileSpreadsheet,
    compactTitleEn: 'GST Return Filing',
    compactSubtitleEn: 'Nil returns & GSTR-1 / GSTR-3B filing support',
  },
  'srv-gst-amendment': {
    tag: 'Amend',
    tone: 'teal',
    icon: SquarePen,
    compactTitleEn: 'GST Registration Amendment',
    compactSubtitleEn: 'Update trade name, address, or bank details',
  },
  'srv-gst-cert': {
    tag: 'Cert PDF',
    tone: 'purple',
    icon: Download,
    compactTitleEn: 'GST Certificate Download',
    compactSubtitleEn: 'Retrieve official GST REG-06 certificate PDF',
    footerOverrideEn: 'Digital PDF delivery',
  },
};

const FALLBACK_TONES: BadgeTone[] = ['blue', 'amber', 'teal', 'purple'];

export const CategoryDetailPage: React.FC = () => {
  const {categorySlug = ''} = useParams();
  const {locale, t, pick} = useLocalization();
  const {serviceCategories} = usePreviewState();
  const category = serviceCategories.find((c) => c.slug === categorySlug);

  if (!category) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#0F172A]">{t.services.categoryNotFound}</h1>
        <p className="mt-2 text-sm text-slate-600">
          {t.services.categoryNotFoundHint}
        </p>
        <Link
          to="/services"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] to-[#2563EB] px-5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          <span>{t.services.backToServices}</span>
        </Link>
      </div>
    );
  }

  const headingText =
    locale === 'hi'
      ? `${pick(category.title)} सेवाएँ`
      : locale === 'en'
        ? CATEGORY_HEADING_TITLES[category.slug]
        : getLocalizedCategoryHeading(category.slug, locale, CATEGORY_HEADING_TITLES[category.slug]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-5 sm:py-7 sm:px-6 space-y-4">
      {/* Top Back Navigation & Main Title */}
      <div>
        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#475569] hover:text-[#1D4ED8] transition-colors"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          <span>{t.services.backToServices}</span>
        </Link>

        <h1 className="mt-2.5 text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#0B162C] leading-tight">
          {headingText}
        </h1>
        <p className="mt-1 text-[13px] sm:text-sm text-[#475569]">
          {t.services.selectOptionSubtitle}
        </p>
      </div>

      {/* Compact, Clickable Sub-Service Action Rows */}
      <div className="flex flex-col gap-3">
        {category.subServices.map((service, index) => {
          const visual = SUB_SERVICE_ROW_VISUALS[service.id];
          const tone = visual?.tone ?? FALLBACK_TONES[index % FALLBACK_TONES.length];
          const toneStyle = BADGE_TONE_STYLES[tone];
          const RowIcon = visual?.icon ?? FileText;
          const tagLabel = visual?.tag ?? category.code;
          const displayTitle =
            locale === 'en' && visual?.compactTitleEn
              ? visual.compactTitleEn
              : locale === 'hi'
                ? pick(service.title)
                : getLocalizedServiceTitle(service.id, locale, pick(service.title));
          const displaySubtitle =
            locale === 'en' && visual?.compactSubtitleEn
              ? visual.compactSubtitleEn
              : pick(service.shortDescription);
          const docCount = service.requiredDocuments.length;
          const footerMeta =
            locale === 'en' && visual?.footerOverrideEn
              ? visual.footerOverrideEn
              : `${docCount} ${docCount === 1 ? t.services.documentSingular : t.services.documentPlural}`;
          const isPrimary = index === 0;

          return (
            <Link
              key={service.id}
              to={`/services/${category.slug}/${service.slug}`}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-3.5 py-3.5 sm:px-4 sm:py-4 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.06)] hover:border-blue-500 hover:shadow-[0_8px_20px_-10px_rgba(37,99,235,0.22)] active:scale-[0.99] transition-all"
            >
              {/* Left: 44x44 Circular Colored Icon Badge + 1-word Tag */}
              <div className="flex w-[56px] shrink-0 flex-col items-center">
                <span
                  aria-hidden="true"
                  className={`flex h-11 w-11 items-center justify-center rounded-full text-white shadow-xs ${toneStyle.circle}`}
                >
                  <RowIcon className="h-5 w-5" />
                </span>
                <span
                  className={`mt-1.5 text-[11px] font-semibold leading-none text-center whitespace-nowrap ${toneStyle.tagText}`}
                >
                  {tagLabel}
                </span>
              </div>

              {/* Middle: Bold Title, 1-line Subtitle, Required Documents Line */}
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] font-bold text-[#0B162C] leading-snug group-hover:text-[#1D4ED8] transition-colors">
                  {displayTitle}
                </h3>
                <p className="mt-0.5 text-xs text-[#334155] leading-snug line-clamp-1">
                  {displaySubtitle}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#64748B]">
                  {footerMeta}
                </p>
              </div>

              {/* Right: Price + Arrow (+ compact Apply Now pill on primary option) */}
              <div className="flex shrink-0 flex-col items-end justify-center gap-1.5 ps-1">
                <div className="flex items-center gap-1.5">
                  <span
                    dir="ltr"
                    className="font-mono text-[15px] sm:text-base font-extrabold text-[#0B162C] tabular-nums"
                  >
                    ₹{service.placeholderAssistanceFeeInr}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 text-[#64748B] group-hover:text-[#1D4ED8] group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 transition-all"
                    aria-hidden="true"
                  />
                </div>
                {isPrimary && (
                  <span className="inline-flex items-center justify-center rounded-full border border-[#2563EB] bg-white px-3 py-0.5 text-[11px] font-semibold text-[#1D4ED8] group-hover:bg-[#1D4ED8] group-hover:text-white transition-colors whitespace-nowrap">
                    {t.services.applyNow}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Bottom Need Assistance? Help Strip */}
      <section
        aria-label={t.services.needAssistance}
        className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.05)]"
      >
        <div className="min-w-0">
          <h2 className="text-[13px] sm:text-sm font-bold text-[#0B162C]">
            {t.services.needAssistance}
          </h2>
          <p className="mt-0.5 text-xs text-[#475569]">
            {t.services.callSupportHint}
          </p>
        </div>

        <Link
          to="/support"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs sm:text-[13px] font-bold text-[#1D4ED8] hover:bg-blue-50 hover:text-[#1E3A8A] transition-colors whitespace-nowrap"
        >
          <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.services.callSupport}</span>
        </Link>
      </section>
    </div>
  );
};

export const ServiceDetailPage: React.FC = () => {
  const {categorySlug = '', serviceSlug = ''} = useParams();
  const navigate = useNavigate();
  const {locale, t, pick} = useLocalization();
  const {
    serviceCategories,
    addToBasket,
    isInBasket,
    authUser,
    isProfileComplete,
    setPendingServiceToApply,
  } = usePreviewState();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const foundCategory = serviceCategories.find((c) => c.slug === categorySlug);
  const foundService = foundCategory?.subServices.find((s) => s.slug === serviceSlug);
  const match = foundCategory && foundService ? {category: foundCategory, service: foundService} : null;

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  if (!match) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#0F172A]">{t.services.serviceNotFound}</h1>
        <Link
          to="/services"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          <span>{t.services.backToServices}</span>
        </Link>
      </div>
    );
  }

  const {category, service} = match;
  const added = isInBasket(service.id);
  const content = SERVICE_DETAIL_CONTENT[service.id];
  const isHindi = locale === 'hi';
  const isRegional = locale !== 'en' && locale !== 'hi';

  const pageTitle = isHindi
    ? content?.displayTitleHi || pick(service.title)
    : isRegional
      ? getLocalizedServiceTitle(service.id, locale, content?.displayTitle || pick(service.title))
      : content?.displayTitle || pick(service.title);

  const requiredDocsList =
    isHindi && content?.requiredDocumentsHi?.length
      ? content.requiredDocumentsHi
      : isRegional && content?.requiredDocuments?.length
        ? content.requiredDocuments.map((doc) => getLocalizedServicePhrase(doc, locale))
        : service.requiredDocuments.length > 0
          ? service.requiredDocuments.map((doc) => pick(doc.label))
          : content?.requiredDocuments ?? [];

  const mandatorySubtitle = `${requiredDocsList.length} ${
    requiredDocsList.length === 1 ? t.services.mandatoryOne : t.services.mandatoryMany
  }`;

  const importantDetailsList =
    isHindi && content?.importantDetailsHi?.length
      ? content.importantDetailsHi
      : isRegional && content?.importantDetails?.length
        ? content.importantDetails.map((line) => getLocalizedServicePhrase(line, locale))
        : content?.importantDetails ?? [
            pick(service.teamEtaLabel),
            pick(service.officialChargesNote),
          ];

  const otpNoticeText = t.services.otpCallNoticeBody;

  const handleAddToBasket = () => {
    addToBasket(service);
    setToastMessage(
      added
        ? `${pageTitle} ${t.services.toastAlreadySuffix}`
        : `${pageTitle} ${t.services.toastAddedSuffix}`
    );
  };

  const handleApplyNow = () => {
    const applyPath = `/services/${category.slug}/${service.slug}/apply`;
    if (!authUser || !isProfileComplete) {
      setPendingServiceToApply({
        categorySlug: category.slug,
        serviceSlug: service.slug,
        serviceName: pageTitle,
        applyPath,
      });
      navigate('/signup');
      return;
    }
    navigate(applyPath);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-5 sm:py-7 sm:px-6 space-y-4 pb-8">
      {/* 1. Top Header: Clean ← Back link + Large Bold Sub-Service Title */}
      <div>
        <Link
          to={`/services/${category.slug}`}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          <span>{t.services.back}</span>
        </Link>

        <h1 className="mt-2.5 text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#0B162C] leading-tight">
          {pageTitle}
        </h1>
      </div>

      {/* 2. Card 1 — Required Documents */}
      <section
        aria-labelledby="required-documents-heading"
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm"
      >
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600"
          >
            <FileText className="h-4 w-4" />
          </span>
          <h2
            id="required-documents-heading"
            className="text-[15px] sm:text-base font-bold text-[#0B162C]"
          >
            {t.services.documentsTitle}
          </h2>
        </div>

        <div className="mt-2.5 inline-flex items-center rounded-lg border border-blue-100 bg-blue-50/80 px-3 py-1 text-xs font-semibold text-blue-700">
          {mandatorySubtitle}
        </div>

        <ol className="mt-3.5 space-y-2.5">
          {requiredDocsList.map((docItem, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-[13px] sm:text-sm leading-relaxed text-slate-700"
            >
              <span className="font-mono text-xs font-bold text-blue-600 mt-0.5 shrink-0 tabular-nums">
                {idx + 1}.
              </span>
              <span>{docItem}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. Card 2 — Possible OTP / Phone Coordination */}
      <section
        aria-labelledby="otp-coordination-heading"
        className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-5"
      >
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100/90 text-amber-800"
          >
            <ShieldCheck className="h-4 w-4" />
          </span>
          <h2
            id="otp-coordination-heading"
            className="text-[15px] sm:text-base font-bold text-amber-950"
          >
            {t.services.otpCallNoticeTitle}
          </h2>
        </div>

        <p className="mt-2.5 text-[13px] sm:text-sm leading-relaxed text-amber-950/90">
          {otpNoticeText}
        </p>
      </section>

      {/* 4. Card 3 — Important Details */}
      <section
        aria-labelledby="important-details-heading"
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm"
      >
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700"
          >
            <Clock className="h-4 w-4" />
          </span>
          <h2
            id="important-details-heading"
            className="text-[15px] sm:text-base font-bold text-[#0B162C]"
          >
            {t.services.limitationsTitle}
          </h2>
        </div>

        <ol className="mt-3 space-y-2.5">
          {importantDetailsList.map((detail, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-[13px] sm:text-sm leading-relaxed text-slate-700"
            >
              <span className="font-mono text-xs font-bold text-slate-500 mt-0.5 shrink-0 tabular-nums">
                {idx + 1}.
              </span>
              <span>{detail}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 5. Bottom Charge Summary Strip & Dual Action Bar */}
      <section
        aria-label={t.services.chargeLabel}
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-3.5"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <span className="text-sm font-semibold text-slate-600">{t.services.chargeLabel}</span>
          <span
            dir="ltr"
            className="font-mono text-xl sm:text-2xl font-extrabold text-[#0B162C] tabular-nums"
          >
            ₹{service.placeholderAssistanceFeeInr}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleAddToBasket}
            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-blue-600 bg-white py-3 px-3 text-sm font-semibold text-blue-600 hover:bg-blue-50 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
          >
            {added ? (
              <>
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.services.addedToBasket}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.services.startApply}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleApplyNow}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 px-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
          >
            <span>{t.services.applyButton}</span>
            <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Basket Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 z-50 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md rounded-xl bg-[#0F172A] px-4 py-3 text-white shadow-xl flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Check className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            <span className="text-xs sm:text-[13px] font-medium truncate">{toastMessage}</span>
          </div>
          <Link
            to="/checkout"
            className="shrink-0 text-xs font-semibold text-blue-300 hover:text-white underline whitespace-nowrap"
          >
            {t.services.viewBasket}
          </Link>
        </div>
      )}
    </div>
  );
};
