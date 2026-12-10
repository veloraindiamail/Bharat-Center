import React from 'react';
import {Link, useParams} from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  FileText,
  Info,
  PhoneCall,
  ShoppingBag,
} from 'lucide-react';
import {
  findCategoryBySlug,
  findSubServiceBySlugs,
} from '../data/mockCatalogue';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';
import {ServiceCategoryIcon} from '../components/ServiceCategoryIcon';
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

      <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-blue-200/70 bg-white/90 px-4 py-3 text-xs text-slate-700 shadow-xs">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
        <span>{t.services.mvpNote}</span>
      </div>

      {/* Compact Google Pay–Style Pill Directory with Search & Category Filters */}
      <div className="mt-7">
        <ServicePillGrid />
      </div>
    </div>
  );
};

export const CategoryDetailPage: React.FC = () => {
  const {categorySlug = ''} = useParams();
  const {t, pick} = useLocalization();
  const category = findCategoryBySlug(categorySlug);

  if (!category) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#0F172A]">Category not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          Only the five MVP launch categories (PAN Card, Voter ID, Passport, PF/EPFO, and GST) are available.
        </p>
        <Link
          to="/services"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] to-[#2563EB] px-5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.services.backToServices}</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link
        to="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#2563EB] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{t.services.backToServices}</span>
      </Link>

      <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-4 max-w-3xl">
        <ServiceCategoryIcon slug={category.slug} size="lg" />
        <div>
          <p className="font-mono text-xs font-bold text-[#2563EB]">{category.code}</p>
          <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">
            {pick(category.title)}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">{pick(category.description)}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {category.subServices.map((service) => (
          <div
            key={service.id}
            className="fintech-card-interactive group flex flex-col justify-between rounded-2xl p-6"
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-lg font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                  {pick(service.title)}
                </h2>
                <div className="text-right shrink-0">
                  <p className="font-mono text-xl font-bold text-[#0F172A] tabular-nums">
                    ₹{service.placeholderAssistanceFeeInr}
                  </p>
                  <p className="text-[11px] text-amber-700 font-medium">
                    {t.services.placeholderFeeTag}
                  </p>
                </div>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {pick(service.shortDescription)}
              </p>

              <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <p>
                  <strong className="text-[#0F172A]">{t.services.teamEta}:</strong>{' '}
                  {pick(service.teamEtaLabel)}
                </p>
                <p>
                  <strong className="text-[#0F172A]">{t.services.officialCharges}:</strong>{' '}
                  {pick(service.officialChargesNote)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <span className="text-xs text-slate-500 tabular-nums">
                {service.requiredDocuments.length} required checklist item(s)
              </span>
              <Link
                to={`/services/${category.slug}/${service.slug}`}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0F172A] px-5 text-sm font-semibold text-white group-hover:bg-[#2563EB] transition-colors whitespace-nowrap"
              >
                <span>View Details</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ServiceDetailPage: React.FC = () => {
  const {categorySlug = '', serviceSlug = ''} = useParams();
  const {t, pick} = useLocalization();
  const {addToBasket, isInBasket} = usePreviewState();
  const match = findSubServiceBySlugs(categorySlug, serviceSlug);

  if (!match) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#0F172A]">Service option not found</h1>
        <Link
          to="/services"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] to-[#2563EB] px-5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.services.backToServices}</span>
        </Link>
      </div>
    );
  }

  const {category, service} = match;
  const added = isInBasket(service.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link to="/services" className="hover:text-[#2563EB]">
          {t.services.backToServices}
        </Link>
        <span aria-hidden="true">/</span>
        <Link to={`/services/${category.slug}`} className="hover:text-[#2563EB]">
          {pick(category.title)}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-[#0F172A]">{pick(service.title)}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-12 items-start">
        {/* Main Service Details */}
        <div className="lg:col-span-8 space-y-6">
          <div className="fintech-card rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <ServiceCategoryIcon slug={category.slug} size="lg" />
              <div>
                <p className="font-mono text-xs font-bold text-[#2563EB]">{category.code}</p>
                <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                  {pick(service.title)}
                </h1>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              {pick(service.fullDescription)}
            </p>
          </div>

          {/* Required Documents Checklist */}
          <div className="fintech-card rounded-2xl p-6">
            <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
              <span>{t.services.documentsTitle}</span>
            </h2>
            <ul className="mt-4 divide-y divide-slate-100">
              {service.requiredDocuments.map((doc) => (
                <li
                  key={doc.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <p className="text-sm font-medium text-[#0F172A]">
                    {pick(doc.label)}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      · {doc.required ? 'Required' : 'Optional'}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 font-mono shrink-0">
                    {doc.formats} · Max {doc.maxSizeMb} MB
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Eligibility & Info Needed */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="fintech-card rounded-2xl p-6">
              <h2 className="text-base font-bold text-[#0F172A]">{t.services.eligibilityTitle}</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 list-disc pl-5">
                {service.eligibility.map((item, idx) => (
                  <li key={idx}>{pick(item)}</li>
                ))}
              </ul>
            </div>

            <div className="fintech-card rounded-2xl p-6">
              <h2 className="text-base font-bold text-[#0F172A]">{t.services.infoNeededTitle}</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 list-disc pl-5">
                {service.informationNeeded.map((item, idx) => (
                  <li key={idx}>{pick(item)}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* OTP / Phone Call Notice */}
          {service.mayRequireOtpOrCall && (
            <div className="fintech-card rounded-2xl p-5 flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">{t.services.otpCallNoticeTitle}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {t.services.otpCallNoticeBody}
                </p>
              </div>
            </div>
          )}

          {/* Limitations & Official Portal Link */}
          <div className="fintech-card rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
              <span>{t.services.limitationsTitle}</span>
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 list-disc pl-5">
              {service.limitations.map((item, idx) => (
                <li key={idx}>{pick(item)}</li>
              ))}
            </ul>
            <div className="pt-2">
              <a
                href={service.officialPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
              >
                <span>
                  {t.services.officialPortalLink}: {service.officialPortalLabel}
                </span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Sticky Fee & Action Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
          <div className="fintech-card relative overflow-hidden rounded-2xl p-6 space-y-5">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#F59E0B]"
            />
            <div>
              <p className="text-xs font-medium text-slate-500">{t.services.assistanceFee}</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-3xl font-bold text-[#0F172A] tabular-nums">
                  ₹{service.placeholderAssistanceFeeInr}
                </span>
                <span className="text-xs text-slate-500">INR</span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#D97706]">{t.services.placeholderFeeTag}</p>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3 text-xs">
              <div>
                <p className="font-semibold text-[#0F172A]">{t.services.officialCharges}</p>
                <p className="mt-1 leading-relaxed text-slate-600">
                  {pick(service.officialChargesNote)}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#0F172A] flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                  <span>{t.services.teamEta}</span>
                </p>
                <p className="mt-1 font-medium text-[#0F172A]">{pick(service.teamEtaLabel)}</p>
                <p className="mt-1 leading-relaxed text-slate-500">{t.services.etaDisclaimer}</p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => addToBasket(service)}
                className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all ${
                  added
                    ? 'border border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] text-white shadow-md shadow-blue-700/20 hover:brightness-110'
                }`}
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>{t.services.addedToBasket}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>{t.services.startApplyPreview}</span>
                  </>
                )}
              </button>

              {added && (
                <Link
                  to="/checkout"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#2563EB] bg-blue-50/40 px-4 text-sm font-semibold text-[#2563EB] hover:bg-blue-50 transition-colors"
                >
                  <span>{t.services.viewBasket}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500 border-t border-slate-100 pt-3">
              {t.brand.privateDisclosureShort}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
