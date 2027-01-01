import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  List,
  ListFilter,
  LogIn,
  MapPin,
  Package,
  Receipt,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import {
  type MockChildServiceOrder,
  type MockParentOrder,
  type OrderStatus,
} from '../data/mockPreviewData';
import type {CategorySlug} from '../data/mockCatalogue';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';
import {FiveStepHorizontalTracker} from '../components/FiveStepHorizontalTracker';
import {StatusLabel} from '../components/StatusLabel';
import {ServicePillGrid} from '../components/ServicePillGrid';
import {PaymentGatewayCheckout} from '../components/PaymentGatewayCheckout';

export const CustomerDashboardHome: React.FC = () => {
  const {t, pick} = useLocalization();
  const {authUser, customerProfile, orders, basket, unreadCount} = usePreviewState();

  const subtitleText = authUser
    ? [
        customerProfile?.fullName || authUser.displayName || 'Bharat Center Customer',
        customerProfile?.district && customerProfile?.state
          ? `${customerProfile.district}, ${customerProfile.state}`
          : customerProfile?.state || customerProfile?.district || '',
      ]
        .filter(Boolean)
        .join(' · ')
    : t.orders.guestDashSubtitle;

  const allChildren = orders.flatMap((o) => o.children);
  const latestOrder = orders[0];
  const attentionChild = allChildren.find((c) => c.status === 'Need Information');
  const completedCount = allChildren.filter((c) => c.status === 'Completed').length;
  const activeCount = allChildren.filter(
    (c) => !['Completed', 'Cancelled', 'Rejected / Unable to Process'].includes(c.status)
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {subtitleText}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A]">
            {t.nav.dashboard}
          </h1>
        </div>
        <Link
          to="/services"
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 transition-all whitespace-nowrap"
        >
          <span>{t.orders.requestNewService}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="fintech-card rounded-2xl p-4">
          <p className="text-xs text-slate-500">{t.orders.kpiActive}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#0F172A] tabular-nums">{activeCount}</p>
        </div>
        <div className="fintech-card rounded-2xl p-4">
          <p className="text-xs text-slate-500">{t.orders.kpiCompleted}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">{completedCount}</p>
        </div>
        <div className="fintech-card rounded-2xl p-4">
          <p className="text-xs text-slate-500">{t.orders.kpiUnreadAlerts}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#2563EB] tabular-nums">{unreadCount}</p>
        </div>
        <div className="fintech-card rounded-2xl p-4">
          <p className="text-xs text-slate-500">{t.orders.kpiBasket}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#0F172A] tabular-nums">{basket.length}</p>
        </div>
      </div>

      {/* Clear Distinction: Action Required From Customer */}
      {attentionChild && (
        <div className="rounded-2xl border border-amber-300/80 bg-gradient-to-r from-amber-50 to-orange-50/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-amber-900">
                {t.orders.actionRequired} · <span className="font-mono">{attentionChild.id}</span>
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
                {pick(attentionChild.serviceTitle)}
              </p>
              {attentionChild.missingInfoRequest && (
                <p className="mt-1 text-xs leading-relaxed text-amber-950">
                  {pick(attentionChild.missingInfoRequest)}
                </p>
              )}
            </div>
          </div>
          <Link
            to={`/orders/${attentionChild.parentOrderId}/service/${attentionChild.id}`}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-xl bg-[#0F172A] px-4 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap"
          >
            {t.orders.viewChildTracker} →
          </Link>
        </div>
      )}

      {/* Recent Combined Multi-Service Order Preview */}
      {latestOrder && (
        <div className="fintech-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                {t.orders.recentOrder} · <span className="font-mono text-[#2563EB]">{latestOrder.id}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {latestOrder.children.length}{' '}
                {latestOrder.children.length === 1 ? t.orders.serviceTrackedOne : t.orders.servicesTrackedMany}{' '}
                {t.orders.underOneCheckout}
              </p>
            </div>
            <Link to="/orders" className="text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap">
              {t.orders.viewAllOrders}
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {latestOrder.children.map((child) => (
            <div key={child.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-[#2563EB]">{child.id}</span>
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  <span className="text-sm font-semibold text-[#0F172A]">{pick(child.serviceTitle)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <StatusLabel status={child.status} />
                  <Link
                    to={`/orders/${child.parentOrderId}/service/${child.id}`}
                    className="text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap"
                  >
                    {t.orders.detailsLink}
                  </Link>
                </div>
              </div>
              <FiveStepHorizontalTracker tracker={child.tracker} status={child.status} compact />
            </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Browse Services — Compact Google Pay–Style Pill Grid with Search & Category Filters */}
      <div className="fintech-card rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#0F172A]">{t.home.popularServices}</h2>
          <Link
            to="/services"
            className="text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap"
          >
            {t.home.viewAll} →
          </Link>
        </div>
        <ServicePillGrid compact />
      </div>
    </div>
  );
};

type OrderFilterTab = 'all' | 'pending' | 'processing' | 'completed' | 'rejected';

function matchesOrderTab(child: MockChildServiceOrder, tab: OrderFilterTab): boolean {
  if (tab === 'all') return true;
  if (tab === 'pending') {
    return ['Draft', 'Payment Pending', 'Pending', 'Need Information'].includes(child.status);
  }
  if (tab === 'processing') {
    return ['Submitted', 'Under Review', 'Processing', 'External Processing'].includes(child.status);
  }
  if (tab === 'completed') return child.status === 'Completed';
  return ['Rejected / Unable to Process', 'Cancelled'].includes(child.status);
}

/**
 * Crisp royal-blue outline line-art icons inside pale ice-blue rounded squares,
 * matching the Bharat Center Orders reference image.
 */
const OrderOutlineTileIcon: React.FC<{
  kind: 'parent' | 'pan-card' | 'voter-id' | 'gst' | 'passport' | 'pf-epfo';
}> = ({kind}) => {
  return (
    <div
      aria-hidden="true"
      className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl border border-[#E1EDFF] bg-[#EEF5FF]"
    >
      {kind === 'parent' && (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7">
          <path
            d="M9 6.5C9 5.67 9.67 5 10.5 5H20.5L26 10.5V27.5C26 28.33 25.33 29 24.5 29H10.5C9.67 29 9 28.33 9 27.5V6.5Z"
            stroke="#1662D4"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M20.5 5V10.5H26" stroke="#1662D4" strokeWidth="1.75" strokeLinejoin="round" />
          <path d="M13 14H20" stroke="#1662D4" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M13 18H18.5" stroke="#1662D4" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M13 22H16.5" stroke="#1662D4" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="25.5" cy="25.5" r="5.5" fill="#EEF5FF" stroke="#1662D4" strokeWidth="1.75" />
          <path
            d="M25.5 22.8V25.7L27.4 26.8"
            stroke="#1662D4"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {kind === 'pan-card' && (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7">
          <path
            d="M8.5 6.5C8.5 5.67 9.17 5 10 5H20L25.5 10.5V27C25.5 27.83 24.83 28.5 24 28.5H10C9.17 28.5 8.5 27.83 8.5 27V6.5Z"
            stroke="#1662D4"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M20 5V10.5H25.5" stroke="#1662D4" strokeWidth="1.75" strokeLinejoin="round" />
          <path d="M12.5 14H19.5" stroke="#1662D4" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M12.5 18H17.5" stroke="#1662D4" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M12.5 22H16" stroke="#1662D4" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="25.2" cy="25.2" r="5.8" fill="#EEF5FF" />
          <path
            d="M29.2 23.6A4.5 4.5 0 0 0 21.3 23.3M21.2 26.8A4.5 4.5 0 0 0 29.1 27.1"
            stroke="#1662D4"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path d="M27.4 23.6H29.6V21.4" stroke="#1662D4" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23 26.8H20.8V29" stroke="#1662D4" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      {kind === 'voter-id' && (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7">
          <rect
            x="4.5"
            y="8.5"
            width="25"
            height="18"
            rx="2.5"
            stroke="#1662D4"
            strokeWidth="1.75"
          />
          <path d="M4.5 13H29.5" stroke="#1662D4" strokeWidth="1.5" />
          <circle cx="11" cy="18.2" r="2.2" stroke="#1662D4" strokeWidth="1.6" />
          <path
            d="M7.6 23.8C8.2 21.8 9.5 21 11 21C12.5 21 13.8 21.8 14.4 23.8"
            stroke="#1662D4"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M17.5 17.2H25.5" stroke="#1662D4" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M17.5 20.6H24" stroke="#1662D4" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M17.5 23.8H21.5" stroke="#1662D4" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="28" cy="26" r="4.6" fill="#EEF5FF" stroke="#84CC16" strokeWidth="1.7" />
          <path
            d="M26 26L27.4 27.4L30.2 24.6"
            stroke="#65A30D"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {kind === 'passport' && (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7">
          <path
            d="M11 8.5L26.5 6.5C27.3 6.4 28 7 28 7.8V26.2C28 27 27.4 27.6 26.6 27.7L24 28"
            stroke="#1662D4"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="8"
            y="8.5"
            width="16.5"
            height="21.5"
            rx="2"
            fill="#EEF5FF"
            stroke="#1662D4"
            strokeWidth="1.75"
          />
          <circle cx="16.25" cy="18.2" r="4.8" stroke="#1662D4" strokeWidth="1.5" />
          <ellipse cx="16.25" cy="18.2" rx="2.1" ry="4.7" stroke="#1662D4" strokeWidth="1.35" />
          <path d="M11.6 18.2H20.9" stroke="#1662D4" strokeWidth="1.35" />
          <path d="M12.5 25.8H20" stroke="#1662D4" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )}

      {kind === 'pf-epfo' && (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7">
          <path
            d="M18 5.5L28 9.2V18.2C28 24.2 23.8 28.6 18 30.8C12.2 28.6 8 24.2 8 18.2V9.2L18 5.5Z"
            stroke="#1662D4"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <text
            x="18"
            y="21"
            textAnchor="middle"
            fill="#1662D4"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="800"
            fontSize="8.5"
            letterSpacing="0.02em"
          >
            EPF
          </text>
        </svg>
      )}

      {kind === 'gst' && (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7">
          <rect
            x="8"
            y="5.5"
            width="20"
            height="25"
            rx="2.5"
            stroke="#1662D4"
            strokeWidth="1.75"
          />
          <text
            x="18"
            y="16.2"
            textAnchor="middle"
            fill="#1662D4"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="800"
            fontSize="7.8"
          >
            GST
          </text>
          <path d="M12 20.5H24" stroke="#1662D4" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M12 24.5H20" stroke="#1662D4" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

const PaymentStatusBadge: React.FC<{
  paymentStatus: MockParentOrder['paymentStatus'] | string;
}> = ({paymentStatus}) => {
  const {t} = useLocalization();
  const label =
    paymentStatus === 'Verified Paid'
      ? t.orders.verifiedPaidLabel
      : paymentStatus === 'Paid'
      ? t.orders.paidLabel
      : paymentStatus === 'Payment Pending'
      ? t.orders.paymentPendingLabel
      : paymentStatus;

  if (paymentStatus === 'Paid' || paymentStatus === 'Verified Paid') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-[#E6F7EE] px-2 py-0.5 text-[11px] font-semibold text-[#15803D] whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 fill-[#16A34A] text-white" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  if (paymentStatus.toLowerCase().includes('fail')) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 whitespace-nowrap">
        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};

function toCategorySlug(slug: string): CategorySlug {
  if (
    slug === 'pan-card' ||
    slug === 'voter-id' ||
    slug === 'passport' ||
    slug === 'pf-epfo' ||
    slug === 'gst'
  ) {
    return slug;
  }
  return 'pan-card';
}

function getChildEdgeColor(status: OrderStatus): string {
  if (['Rejected / Unable to Process', 'Cancelled'].includes(status)) return 'bg-[#DC2626]';
  if (['Pending', 'Need Information', 'Payment Pending', 'Draft'].includes(status)) return 'bg-[#F59E0B]';
  return 'bg-[#1662D4]';
}

function getChildDateLabel(child: MockChildServiceOrder, parentCreatedAt: string): string {
  const latestEvent = child.timeline[child.timeline.length - 1];
  if (latestEvent?.timestamp) {
    return latestEvent.timestamp;
  }
  return parentCreatedAt;
}

const ORDER_CARD_LABELS: Record<
  string,
  {
    serviceOne: string;
    serviceMany: string;
    viewTrack: string;
    hideDetails: string;
    orderReceipt: string;
  }
> = {
  en: {
    serviceOne: 'Service',
    serviceMany: 'Services',
    viewTrack: 'View Details / Track Order',
    hideDetails: 'Hide Details',
    orderReceipt: 'Order Receipt',
  },
  hi: {
    serviceOne: 'सेवा',
    serviceMany: 'सेवाएँ',
    viewTrack: 'विवरण देखें / ऑर्डर ट्रैक करें',
    hideDetails: 'विवरण छिपाएँ',
    orderReceipt: 'ऑर्डर रसीद',
  },
  mr: {
    serviceOne: 'सेवा',
    serviceMany: 'सेवा',
    viewTrack: 'तपशील पहा / ऑर्डर ट्रॅक करा',
    hideDetails: 'तपशील लपवा',
    orderReceipt: 'ऑर्डर पावती',
  },
  bn: {
    serviceOne: 'পরিষেবা',
    serviceMany: 'পরিষেবা',
    viewTrack: 'বিস্তারিত দেখুন / অর্ডার ট্র্যাক করুন',
    hideDetails: 'বিস্তারিত লুকান',
    orderReceipt: 'অর্ডার রসিদ',
  },
  ta: {
    serviceOne: 'சேவை',
    serviceMany: 'சேவைகள்',
    viewTrack: 'விவரங்கள் / ஆர்டரைக் கண்காணிக்கவும்',
    hideDetails: 'விவரங்களை மறை',
    orderReceipt: 'ஆர்டர் ரசீது',
  },
  te: {
    serviceOne: 'సేవ',
    serviceMany: 'సేవలు',
    viewTrack: 'వివరాలు / ఆర్డర్ ట్రాక్ చేయండి',
    hideDetails: 'వివరాలు దాచండి',
    orderReceipt: 'ఆర్డర్ రసీదు',
  },
  gu: {
    serviceOne: 'સેવા',
    serviceMany: 'સેવાઓ',
    viewTrack: 'વિગતો જુઓ / ઓર્ડર ટ્રેક કરો',
    hideDetails: 'વિગતો છુપાવો',
    orderReceipt: 'ઓર્ડર રસીદ',
  },
  kn: {
    serviceOne: 'ಸೇವೆ',
    serviceMany: 'ಸೇವೆಗಳು',
    viewTrack: 'ವಿವರಗಳು / ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    hideDetails: 'ವಿವರಗಳನ್ನು ಮರೆಮಾಡಿ',
    orderReceipt: 'ಆರ್ಡರ್ ರಸೀದಿ',
  },
  ml: {
    serviceOne: 'സേവനം',
    serviceMany: 'സേവനങ്ങൾ',
    viewTrack: 'വിവരങ്ങൾ / ഓർഡർ ട്രാക്ക് ചെയ്യുക',
    hideDetails: 'വിവരങ്ങൾ മറയ്ക്കുക',
    orderReceipt: 'ഓർഡർ രസീത്',
  },
  pa: {
    serviceOne: 'ਸੇਵਾ',
    serviceMany: 'ਸੇਵਾਵਾਂ',
    viewTrack: 'ਵੇਰਵੇ / ਆਰਡਰ ਟਰੈਕ ਕਰੋ',
    hideDetails: 'ਵੇਰਵੇ ਲੁਕਾਓ',
    orderReceipt: 'ਆਰਡਰ ਰਸੀਦ',
  },
  or: {
    serviceOne: 'ସେବା',
    serviceMany: 'ସେବାଗୁଡ଼ିକ',
    viewTrack: 'ବିବରଣୀ / ଅର୍ଡର ଟ୍ରାକ୍ କରନ୍ତୁ',
    hideDetails: 'ବିବରଣୀ ଲୁଚାନ୍ତୁ',
    orderReceipt: 'ଅର୍ଡର ରସିଦ',
  },
  as: {
    serviceOne: 'সেৱা',
    serviceMany: 'সেৱাসমূহ',
    viewTrack: 'বিৱৰণ / অৰ্ডাৰ ট্ৰেক কৰক',
    hideDetails: 'বিৱৰণ লুকুৱাওক',
    orderReceipt: 'অৰ্ডাৰ ৰছিদ',
  },
  ur: {
    serviceOne: 'سروس',
    serviceMany: 'خدمات',
    viewTrack: 'تفصیلات / آرڈر ٹریک کریں',
    hideDetails: 'تفصیلات چھپائیں',
    orderReceipt: 'آرڈر رسید',
  },
  mai: {
    serviceOne: 'सेवा',
    serviceMany: 'सेवासभ',
    viewTrack: 'विवरण देखू / ऑर्डर ट्रैक करू',
    hideDetails: 'विवरण नुकाउ',
    orderReceipt: 'ऑर्डर रसीद',
  },
  kok: {
    serviceOne: 'सेवा',
    serviceMany: 'सेवा',
    viewTrack: 'तपशील पळयात / ऑर्डर ट्रॅक करात',
    hideDetails: 'तपशील लिपयात',
    orderReceipt: 'ऑर्डर पावती',
  },
};

export const OrdersListPage: React.FC = () => {
  const {locale, t, pick} = useLocalization();
  const cardLabels = ORDER_CARD_LABELS[locale] ?? ORDER_CARD_LABELS.en;
  const {
    authUser,
    orders,
    refreshOrdersFromStorage,
    setPendingServiceToApply,
    setReturnPage,
  } = usePreviewState();
  const [tab, setTab] = useState<OrderFilterTab>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const pillRailRef = useRef<HTMLDivElement | null>(null);
  const pillBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const touchStartRef = useRef<{x: number; y: number} | null>(null);

  const [scrollState, setScrollState] = useState<{
    canScrollLeft: boolean;
    canScrollRight: boolean;
    hasOverflow: boolean;
  }>({
    canScrollLeft: false,
    canScrollRight: false,
    hasOverflow: false,
  });

  const handleRetryFetch = () => {
    setIsLoading(true);
    setLoadError(null);
    window.setTimeout(() => {
      refreshOrdersFromStorage();
      setIsLoading(false);
    }, 250);
  };

  // Dynamic real counts calculated strictly from customer orders
  // (Total Orders counts Parent Orders; status tabs count individual Child Services)
  const orderStats = useMemo(() => {
    const allChildren = orders.flatMap((parent) => parent.children);
    return {
      totalParentOrders: orders.length,
      pending: allChildren.filter((child) => matchesOrderTab(child, 'pending')).length,
      processing: allChildren.filter((child) => matchesOrderTab(child, 'processing')).length,
      completed: allChildren.filter((child) => matchesOrderTab(child, 'completed')).length,
      rejected: allChildren.filter((child) => matchesOrderTab(child, 'rejected')).length,
    };
  }, [orders]);

  const tabs: Array<{
    id: OrderFilterTab;
    label: string;
    count: number;
    showCountInParens: boolean;
  }> = useMemo(
    () => [
      {id: 'all', label: t.orders.tabAll, count: orderStats.totalParentOrders, showCountInParens: false},
      {id: 'pending', label: t.orders.tabPending, count: orderStats.pending, showCountInParens: true},
      {id: 'processing', label: t.orders.tabProcessing, count: orderStats.processing, showCountInParens: true},
      {id: 'completed', label: t.orders.tabCompleted, count: orderStats.completed, showCountInParens: true},
      {id: 'rejected', label: t.orders.tabRejected, count: orderStats.rejected, showCountInParens: true},
    ],
    [orderStats, t.orders]
  );

  const activeTabIndex = Math.max(
    0,
    tabs.findIndex((item) => item.id === tab)
  );

  const syncScrollState = useCallback(() => {
    const el = pillRailRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setScrollState({
      hasOverflow: maxScroll > 4,
      canScrollLeft: el.scrollLeft > 2,
      canScrollRight: el.scrollLeft < maxScroll - 2,
    });
  }, []);

  useEffect(() => {
    syncScrollState();
    const el = pillRailRef.current;
    if (!el) return;
    const onResize = () => syncScrollState();
    window.addEventListener('resize', onResize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => syncScrollState());
      observer.observe(el);
    }

    return () => {
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
    };
  }, [syncScrollState]);

  useEffect(() => {
    const btn = pillBtnRefs.current[tab];
    const rail = pillRailRef.current;
    if (!btn || !rail) return;
    const left = btn.offsetLeft;
    const right = left + btn.offsetWidth;
    if (left < rail.scrollLeft + 8) {
      rail.scrollTo({left: Math.max(0, left - 16), behavior: 'smooth'});
    } else if (right > rail.scrollLeft + rail.clientWidth - 28) {
      rail.scrollTo({left: right - rail.clientWidth + 32, behavior: 'smooth'});
    }
  }, [tab]);

  const handleScrollPills = (direction: 'left' | 'right') => {
    const rail = pillRailRef.current;
    if (rail && scrollState.hasOverflow) {
      const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
      if (direction === 'left' && rail.scrollLeft > 2) {
        rail.scrollBy({left: -140, behavior: 'smooth'});
        return;
      }
      if (direction === 'right' && rail.scrollLeft < maxScroll - 2) {
        rail.scrollBy({left: 140, behavior: 'smooth'});
        return;
      }
    }
    const nextIdx =
      direction === 'left'
        ? Math.max(0, activeTabIndex - 1)
        : Math.min(tabs.length - 1, activeTabIndex + 1);
    setTab(tabs[nextIdx].id);
  };

  const handleContentTouchStart: React.TouchEventHandler<HTMLDivElement> = (e) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {x: e.touches[0].clientX, y: e.touches[0].clientY};
  };

  const handleContentTouchEnd: React.TouchEventHandler<HTMLDivElement> = (e) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0 && activeTabIndex < tabs.length - 1) {
        setTab(tabs[activeTabIndex + 1].id);
      } else if (dx > 0 && activeTabIndex > 0) {
        setTab(tabs[activeTabIndex - 1].id);
      }
    }
  };

  const filteredParents = useMemo(() => {
    return orders
      .map((parent) => ({
        ...parent,
        totalChildCount: parent.children.length,
        completedChildCount: parent.children.filter((c) => c.status === 'Completed').length,
        allChildren: parent.children,
        matchingChildren: parent.children.filter((child) => matchesOrderTab(child, tab)),
      }))
      .filter((parent) => parent.matchingChildren.length > 0);
  }, [orders, tab]);

  const toggleOrder = useCallback((orderId: string) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-3.5 pb-4">
      {/* Compact Ice-Blue Header Banner with Outline Checklist Icon, India Gate Silhouette & Tricolour Wave */}
      <section className="relative overflow-hidden rounded-2xl border border-[#DCE8FA] bg-gradient-to-r from-[#EBF3FF] via-[#EFF6FF] to-[#E1EEFF] px-4 py-4 sm:px-6 sm:py-5">
        {/* Subtle pale-blue India Gate & dome silhouette on right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 120"
          fill="none"
          className="pointer-events-none absolute right-2 bottom-0 h-24 sm:h-28 w-auto opacity-35 text-[#8AB7F0]"
        >
          <path
            d="M28 120V84H38V74L44 66L50 74V84H64V66L72 54L80 66V84H98V36C98 22 110 12 126 12H154C170 12 182 22 182 36V120H28Z"
            fill="currentColor"
          />
          <rect x="108" y="22" width="64" height="8" rx="2" fill="#DCEBFF" opacity="0.6" />
          <path
            d="M124 120V74C124 65 131 58 140 58C149 58 156 65 156 74V120H124Z"
            fill="#E8F2FF"
          />
        </svg>

        {/* Smooth flowing Saffron-White-Green tricolour ribbon along bottom-right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 95"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute right-0 bottom-0 h-14 sm:h-16 w-40 sm:w-52"
        >
          <path d="M18 95C82 68 168 42 260 12V30C172 54 96 76 42 95H18Z" fill="#F5931E" />
          <path d="M42 95C96 76 172 54 260 30V48C178 68 112 83 68 95H42Z" fill="#FFFFFF" />
          <path d="M68 95C112 83 178 68 260 48V68C190 82 134 90 96 95H68Z" fill="#168A3E" />
        </svg>

        <div className="relative flex items-center gap-3.5 sm:gap-4">
          {/* Crisp dark navy outline checklist + magnifying glass icon */}
          <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center text-[#0D2554]">
            <svg viewBox="0 0 48 48" fill="none" className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
              <path
                d="M10 8C10 6.34 11.34 5 13 5H27L35 13V24"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M27 5V13H35"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M24 39H13C11.34 39 10 37.66 10 36V8"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path d="M14.5 16L16.5 18L20 14.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M23 16.5H28.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M14.5 23.5L16.5 25.5L20 22" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M23 24H26.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M14.5 31L16.5 33L20 29.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="32.5" cy="31.5" r="6.5" stroke="currentColor" strokeWidth="2.4" fill="#EBF3FF" />
              <path d="M37.4 36.4L42 41" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
          </div>

          <div className="min-w-0 pr-12 sm:pr-24">
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#0D2554]">
              {t.orders.pageTitle}
            </h1>
            <p className="mt-0.5 text-xs sm:text-[13px] leading-snug text-[#334E68] max-w-md">
              {t.orders.pageSubtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Scrollable Rounded Pill Filter Bar with Left/Right Chevron Controls (shown when signed in) */}
      {authUser && (
      <nav aria-label="Filter orders by status" className="relative flex items-center">
        {scrollState.canScrollLeft && (
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 flex items-center bg-gradient-to-r from-[#F5F8FC] via-[#F5F8FC]/95 to-transparent pr-4">
            <button
              type="button"
              onClick={() => handleScrollPills('left')}
              aria-label="Scroll filters left"
              className="pointer-events-auto inline-flex h-8 w-7 items-center justify-center rounded-full text-[#334E68] hover:bg-white hover:text-[#0D2554] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <div
          ref={pillRailRef}
          onScroll={syncScrollState}
          role="tablist"
          aria-label="Order status filters"
          className="flex w-full items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-0.5 pr-8"
        >
          {tabs.map((item) => {
            const active = tab === item.id;
            const isAll = item.id === 'all';
            return (
              <button
                key={item.id}
                ref={(node) => {
                  pillBtnRefs.current[item.id] = node;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-xs sm:text-[13px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#1662D4] text-white border border-[#1662D4] shadow-[0_2px_8px_-2px_rgba(22,98,212,0.45)]'
                    : 'bg-white text-[#0D2554] border border-[#CBD9EC] hover:border-[#93C5FD] hover:bg-[#F5F9FF]'
                }`}
              >
                {isAll && <List className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                <span>
                  {item.label}
                  {item.showCountInParens && !isLoading ? ` (${item.count})` : ''}
                </span>
              </button>
            );
          })}
        </div>

        {(scrollState.canScrollRight || activeTabIndex < tabs.length - 1) && (
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 flex items-center bg-gradient-to-l from-[#F5F8FC] via-[#F5F8FC]/95 to-transparent pl-5">
            <button
              type="button"
              onClick={() => handleScrollPills('right')}
              aria-label="Scroll filters right"
              className="pointer-events-auto inline-flex h-8 w-7 items-center justify-center rounded-full text-[#334E68] hover:bg-white hover:text-[#0D2554] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </nav>
      )}

      {/* Orders Content Area (supports left/right touch swipe across status tabs) */}
      <div
        onTouchStart={handleContentTouchStart}
        onTouchEnd={handleContentTouchEnd}
        className="space-y-3"
      >
        {!authUser ? (
          <div className="rounded-xl border border-[#DCE6F3] bg-white p-8 sm:p-10 text-center space-y-4 shadow-2xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#1662D4]">
              <Package className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#0D2554]">
                {t.orders.guestTitle}
              </h2>
              <p className="text-xs text-[#486581] max-w-sm mx-auto">
                {t.orders.guestSubtitle}
              </p>
            </div>
            <Link
              to="/signup"
              onClick={() => {
                setPendingServiceToApply(null);
                setReturnPage('/orders');
              }}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1662D4] px-5 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-[#124FAD] transition-colors"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{t.orders.signInCreateAccount}</span>
            </Link>
          </div>
        ) : isLoading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((card) => (
              <div
                key={card}
                className="rounded-xl border border-[#DCE6F3] bg-white px-3.5 py-3 animate-pulse flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="h-11 w-11 rounded-xl bg-[#EEF5FF] shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3.5 w-36 rounded bg-slate-200" />
                    <div className="h-3.5 w-52 rounded bg-slate-100" />
                    <div className="h-3 w-40 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="h-8.5 w-24 rounded-lg bg-[#EEF5FF] shrink-0" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-white p-6 text-center space-y-2.5 shadow-2xs"
          >
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-sm font-bold text-[#0D2554]">{t.orders.unableToLoadTitle}</h2>
            <p className="text-xs text-[#486581] max-w-sm mx-auto">{loadError}</p>
            <button
              type="button"
              onClick={handleRetryFetch}
              className="inline-flex h-8.5 items-center gap-1.5 rounded-lg bg-[#1662D4] px-4 text-xs font-semibold text-white hover:bg-[#124FAD] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.orders.retry}</span>
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-xl border border-[#DCE6F3] bg-white p-8 sm:p-10 text-center space-y-4 shadow-2xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#1662D4]">
              <Package className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#0D2554]">{t.orders.emptyTitle}</h2>
              <p className="text-xs text-[#486581] max-w-sm mx-auto">
                {t.orders.emptyMessage}
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1662D4] px-5 text-xs sm:text-sm font-semibold text-white hover:bg-[#124FAD] transition-colors"
            >
              <span>{t.orders.browseServices}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : filteredParents.length === 0 ? (
          <div className="rounded-xl border border-[#DCE6F3] bg-white p-7 text-center space-y-2.5 shadow-2xs">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#1662D4]">
              <ListFilter className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0D2554]">{t.orders.noMatchingTitle}</h2>
              <p className="mt-0.5 text-xs text-[#486581]">{t.orders.emptyFiltered}</p>
            </div>
            <button
              type="button"
              onClick={() => setTab('all')}
              className="inline-flex h-8.5 items-center justify-center rounded-lg bg-[#1662D4] px-4 text-xs font-semibold text-white hover:bg-[#124FAD] transition-colors cursor-pointer"
            >
              {t.orders.resetFilter}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredParents.map((parent) => {
              const allCompleted =
                parent.totalChildCount > 0 && parent.completedChildCount === parent.totalChildCount;
              const isExpanded = expandedOrderId === parent.id;
              const serviceCountText = `${parent.totalChildCount} ${
                parent.totalChildCount === 1 ? cardLabels.serviceOne : cardLabels.serviceMany
              }`;
              const isPaid =
                parent.paymentStatus === 'Paid' || parent.paymentStatus === 'Verified Paid';

              return (
                <article
                  key={parent.id}
                  aria-label={`Order ${parent.id}`}
                  className={`relative overflow-hidden rounded-xl border bg-white transition-all ${
                    isExpanded
                      ? 'border-[#93C5FD] shadow-[0_6px_18px_-6px_rgba(22,98,212,0.18)]'
                      : 'border-[#DCE6F3] shadow-[0_2px_10px_-4px_rgba(16,42,67,0.08)] hover:border-[#BFDBFE]'
                  }`}
                >
                  {/* Slim Left Vertical Accent Strip */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-1.5 bottom-1.5 w-[3.5px] rounded-r-full ${
                      isPaid ? 'bg-[#16A34A]' : 'bg-[#F59E0B]'
                    }`}
                  />

                  {/* Single Unified Order Card Trigger */}
                  <button
                    type="button"
                    onClick={() => toggleOrder(parent.id)}
                    aria-expanded={isExpanded}
                    aria-controls={`order-details-${parent.id}`}
                    className="w-full cursor-pointer px-3.5 py-3.5 sm:px-4 sm:py-4 text-start transition-colors hover:bg-[#F8FBFF]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1662D4]"
                  >
                    <div className="flex items-center justify-between gap-3 pl-1">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <OrderOutlineTileIcon kind="parent" />

                        <div className="min-w-0 space-y-1.5">
                          {/* Order ID | Calendar Date */}
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="font-mono text-xs sm:text-sm font-extrabold text-[#1454B8] tracking-tight">
                              {parent.id}
                            </span>
                            <span aria-hidden="true" className="text-[#CBD5E1]">|</span>
                            <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-[#475569]">
                              <Calendar className="h-3 w-3 shrink-0 text-[#64748B]" aria-hidden="true" />
                              <span>{parent.createdAt}</span>
                            </span>
                          </div>

                          {/* Paid Badge + Service Count */}
                          <div className="flex flex-wrap items-center gap-2">
                            <PaymentStatusBadge paymentStatus={parent.paymentStatus} />
                            <span className="inline-flex items-center gap-1 rounded-md border border-[#DCE6F3] bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-semibold text-[#334155]">
                              <Package className="h-3 w-3 text-[#64748B]" aria-hidden="true" />
                              <span>{serviceCountText}</span>
                            </span>
                          </div>

                          {/* Total Amount · Expand/Track Toggle */}
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5">
                            <span className="font-mono text-sm sm:text-[15px] font-extrabold text-[#0D2554] tabular-nums">
                              ₹{parent.totalSnapshotInr}
                            </span>
                            <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1662D4]">
                              <span>{isExpanded ? cardLabels.hideDetails : cardLabels.viewTrack}</span>
                              <ChevronDown
                                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right-side Compact Progress Tile */}
                      <div className="flex items-center border-l border-[#E8EFF8] pl-3 shrink-0">
                        {allCompleted ? (
                          <div className="flex min-w-[78px] sm:min-w-[94px] flex-col items-center justify-center rounded-xl bg-[#E8F8EF] px-2.5 py-2.5 text-center">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#16A34A] text-white">
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span className="mt-1 text-[11px] sm:text-xs font-bold text-[#15803D]">
                              {t.orders.completedBadge}
                            </span>
                            <span className="font-mono text-[10px] font-semibold text-[#166534] tabular-nums">
                              {parent.completedChildCount}/{parent.totalChildCount} {t.orders.doneSuffix}
                            </span>
                          </div>
                        ) : (
                          <div className="flex min-w-[78px] sm:min-w-[94px] flex-col items-center justify-center rounded-xl bg-[#EEF5FF] px-2.5 py-2 text-center">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1662D4] text-white">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <span className="mt-1 text-[11px] font-bold text-[#1662D4]">
                              {t.orders.inProgressBadge}
                            </span>
                            <span className="font-mono text-[10px] font-semibold text-[#475569] tabular-nums">
                              {parent.completedChildCount}/{parent.totalChildCount} {t.orders.doneSuffix}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Expandable Multi-Service Detail View inside the same order card */}
                  {isExpanded && (
                    <div
                      id={`order-details-${parent.id}`}
                      className="border-t border-[#E2ECF8] bg-[#F8FBFF] px-3.5 py-3.5 sm:px-4 sm:py-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pl-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#475569]">
                          <span className="font-bold text-[#0D2554]">
                            {t.orders.childServices} ({parent.totalChildCount})
                          </span>
                          {parent.receiptRef && (
                            <>
                              <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                              <span className="inline-flex items-center gap-1 text-[11px]">
                                <Receipt className="h-3 w-3 text-[#64748B]" aria-hidden="true" />
                                <span>
                                  {t.orders.receiptRef}{' '}
                                  <strong className="font-mono text-[#0D2554]">{parent.receiptRef}</strong>
                                </span>
                              </span>
                            </>
                          )}
                        </div>

                        <Link
                          to={`/orders/${parent.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1662D4] hover:text-[#0D2554] hover:underline whitespace-nowrap"
                        >
                          <span>{cardLabels.orderReceipt}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </div>

                      <div className="space-y-2.5 pl-1">
                        {parent.allChildren.map((child) => {
                          const categorySlug = toCategorySlug(child.categorySlug);
                          const dateLabel = getChildDateLabel(child, parent.createdAt);
                          const isCompleted = child.status === 'Completed';
                          const isAttention = child.status === 'Need Information';
                          const matchesCurrentTab = tab === 'all' || matchesOrderTab(child, tab);

                          return (
                            <div
                              key={child.id}
                              className={`relative overflow-hidden rounded-xl border bg-white p-3.5 space-y-3 transition-colors ${
                                matchesCurrentTab && tab !== 'all'
                                  ? 'border-[#93C5FD] shadow-[0_2px_8px_-4px_rgba(22,98,212,0.16)]'
                                  : 'border-[#DCE6F3]'
                              }`}
                            >
                              {/* Slim Left Vertical Accent Strip per service */}
                              <span
                                aria-hidden="true"
                                className={`absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full ${getChildEdgeColor(
                                  child.status
                                )}`}
                              />

                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pl-1">
                                <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                                  <OrderOutlineTileIcon kind={categorySlug} />

                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                      <span className="font-mono text-xs sm:text-[13px] font-extrabold text-[#1454B8] tracking-tight">
                                        {child.id}
                                      </span>
                                      <span aria-hidden="true" className="text-[#CBD5E1]">|</span>
                                      <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-[#475569]">
                                        <Calendar className="h-3 w-3 shrink-0 text-[#64748B]" aria-hidden="true" />
                                        <span>{dateLabel}</span>
                                      </span>
                                      {typeof child.feeSnapshotInr === 'number' && (
                                        <>
                                          <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                                          <span className="font-mono text-[11px] sm:text-xs font-semibold text-[#334155] tabular-nums">
                                            ₹{child.feeSnapshotInr}
                                          </span>
                                        </>
                                      )}
                                    </div>

                                    <h3 className="mt-0.5 text-[13px] sm:text-sm font-bold text-[#0D2554] leading-snug">
                                      {pick(child.serviceTitle)}
                                    </h3>

                                    <p className="mt-0.5 text-[11px] sm:text-xs text-[#475569] leading-snug">
                                      {pick(child.etaText)}
                                    </p>

                                    {isAttention && child.missingInfoRequest && (
                                      <p className="mt-1.5 inline-flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 px-2.5 py-1 text-[11px] font-medium text-amber-900">
                                        <AlertCircle
                                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                                          aria-hidden="true"
                                        />
                                        <span>{pick(child.missingInfoRequest)}</span>
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className="flex flex-wrap sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pl-1 sm:pl-0">
                                  <StatusLabel status={child.status} />
                                  <Link
                                    to={`/orders/${parent.id}/service/${child.id}`}
                                    className="inline-flex h-8.5 items-center justify-center gap-1.5 rounded-lg bg-[#1662D4] px-3.5 text-xs font-semibold text-white shadow-[0_2px_6px_-2px_rgba(22,98,212,0.5)] hover:bg-[#124FAD] transition-colors whitespace-nowrap"
                                  >
                                    {isCompleted ? (
                                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    ) : (
                                      <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    )}
                                    <span>{t.orders.viewChildTracker}</span>
                                  </Link>
                                </div>
                              </div>

                              <div className="border-t border-[#EDF2F7] pt-2.5 pl-1">
                                <FiveStepHorizontalTracker
                                  tracker={child.tracker}
                                  status={child.status}
                                  compact
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Slim Single-Row Need Help? Support Card */}
      <section
        aria-label="Help and support"
        className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE6F3] bg-white px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-[0_1px_4px_rgba(16,42,67,0.04)]"
      >
        <p className="text-xs sm:text-[13px] text-[#475569] min-w-0">
          <strong className="font-bold text-[#0D2554]">{t.orders.needHelp}</strong>{' '}
          <span>{t.orders.contactSupportTeam}</span>
        </p>

        <Link
          to="/support"
          className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg border border-[#CBD9EC] bg-white px-3 text-xs font-semibold text-[#0D2554] hover:border-[#1662D4] hover:text-[#1662D4] transition-colors whitespace-nowrap"
        >
          {t.orders.contactUs}
        </Link>
      </section>
    </div>
  );
};

export const ParentOrderDetailPage: React.FC = () => {
  const {parentOrderId} = useParams();
  const {t, pick} = useLocalization();
  const {orders} = usePreviewState();
  const parent = orders.find((o) => o.id === parentOrderId);

  if (!parent) {
    return (
      <div className="fintech-card rounded-2xl p-8 text-center">
        <p className="text-base font-semibold text-[#0F172A]">{t.orders.orderNotFound}</p>
        <Link to="/orders" className="mt-4 inline-block text-sm font-semibold text-[#2563EB] hover:underline">
          {t.orders.backToMyOrders}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/orders" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#2563EB] transition-colors">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t.orders.backTo} {t.orders.pageTitle}</span>
      </Link>

      <div className="fintech-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">{t.orders.parentOrder}</p>
            <h1 className="font-mono text-2xl font-bold text-[#0F172A]">{parent.id}</h1>
            <p className="mt-1 text-xs text-slate-500">
              {t.orders.placedOn} {parent.createdAt} · {parent.customerDistrict}, {parent.customerState}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-500">{t.orders.totalSnapshot}</p>
            <p className="font-mono text-2xl font-bold text-[#2563EB] tabular-nums">
              ₹{parent.totalSnapshotInr}
            </p>
            <div className="mt-1 flex sm:justify-end">
              <PaymentStatusBadge paymentStatus={parent.paymentStatus} />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            <span>
              {t.orders.receiptRef} <strong className="font-mono text-[#0F172A]">{parent.receiptRef}</strong> ·{' '}
              {parent.paymentProvider} Ref:{' '}
              <strong className="font-mono text-[#0F172A]">{parent.paymentReference}</strong>
            </span>
          </div>
          <span className="text-slate-500">{t.orders.immutableSnapshot}</span>
        </div>
      </div>

      {/* Independent Child Service Cards */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-[#0F172A]">
          {t.orders.childServices} ({parent.children.length})
        </h2>
        {parent.children.map((child) => (
          <div key={child.id} className="fintech-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-bold text-[#2563EB]">{child.id}</span>
                  <span>·</span>
                  <span className="font-mono tabular-nums">₹{child.feeSnapshotInr}</span>
                </div>
                <h3 className="mt-1 text-base font-bold text-[#0F172A]">{pick(child.serviceTitle)}</h3>
                <p className="mt-0.5 text-xs text-slate-500">{pick(child.etaText)}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusLabel status={child.status} />
                <Link
                  to={`/orders/${parent.id}/service/${child.id}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.orders.viewChildTracker}</span>
                </Link>
              </div>
            </div>

            <FiveStepHorizontalTracker tracker={child.tracker} status={child.status} compact />
          </div>
        ))}
      </div>
    </div>
  );
};

export const ChildOrderDetailPage: React.FC = () => {
  const {parentOrderId, childOrderId} = useParams();
  const {t, pick} = useLocalization();
  const {orders} = usePreviewState();
  const [downloadNotice, setDownloadNotice] = useState(false);

  const parent = orders.find((o) => o.id === parentOrderId);
  const child = parent?.children.find((c) => c.id === childOrderId);

  if (!parent || !child) {
    return (
      <div className="fintech-card rounded-2xl p-8 text-center">
        <p className="text-base font-semibold text-[#0F172A]">{t.orders.childOrderNotFound}</p>
        <Link to="/orders" className="mt-4 inline-block text-sm font-semibold text-[#2563EB] hover:underline">
          {t.orders.backToMyOrders}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <Link
          to={`/orders/${parent.id}`}
          className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-[#2563EB] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {t.orders.backToParentOrder} <strong className="font-mono">{parent.id}</strong>
          </span>
        </Link>
        <span className="font-mono">{t.orders.feeSnapshot} ₹{child.feeSnapshotInr}</span>
      </div>

      {/* Main Header & Five-Step Horizontal Tracker */}
      <div className="fintech-card rounded-2xl p-5 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="font-mono text-xs font-bold text-[#2563EB]">{child.id}</p>
            <h1 className="mt-1 text-xl font-bold text-[#0F172A] sm:text-2xl">
              {pick(child.serviceTitle)}
            </h1>
            <p className="mt-1 text-xs text-slate-500">{pick(child.etaText)}</p>
          </div>
          <StatusLabel status={child.status} />
        </div>

        <FiveStepHorizontalTracker tracker={child.tracker} status={child.status} />
      </div>

      {/* Customer Action Required vs Team Work Status */}
      {child.missingInfoRequest && (
        <div className="rounded-2xl border border-amber-300/80 bg-gradient-to-r from-amber-50 to-orange-50/60 p-5 space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-amber-950">{t.orders.actionRequired}</h2>
              <p className="mt-1 text-sm text-amber-900">{pick(child.missingInfoRequest)}</p>
            </div>
          </div>
          <div className="pt-1">
            <Link
              to="/documents"
              className="inline-flex min-h-[42px] items-center rounded-xl bg-[#0F172A] px-4 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors"
            >
              {t.orders.uploadRequestedDoc}
            </Link>
          </div>
        </div>
      )}

      {child.publicDelayReason && (
        <div className="fintech-card rounded-2xl p-5 flex items-start gap-3">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">{t.orders.delayNotice}</h2>
            <p className="mt-1 text-sm text-slate-600">{pick(child.publicDelayReason)}</p>
          </div>
        </div>
      )}

      {/* Final Output Deliverable */}
      {child.finalOutputName && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-emerald-950">{t.orders.finalOutput}</h2>
              <p className="mt-0.5 font-mono text-xs text-emerald-800">{child.finalOutputName}</p>
            </div>
            <button
              type="button"
              onClick={() => setDownloadNotice(true)}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t.orders.secureDownload}</span>
            </button>
          </div>
          {downloadNotice && (
            <p className="text-xs text-emerald-900 border-t border-emerald-200 pt-2.5">
              {t.orders.preparingDownload} <span className="font-mono">{child.finalOutputName}</span>.
            </p>
          )}
        </div>
      )}

      {/* Timeline & Linked Documents */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 fintech-card rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-[#0F172A]">{t.orders.eventTimeline}</h2>
          <ol className="mt-4 space-y-4">
            {child.timeline.map((event) => (
              <li key={event.id} className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#0F172A]">{pick(event.title)}</span>
                  <span className="font-mono shrink-0">{event.timestamp}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{pick(event.detail)}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-5 fintech-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F172A]">{t.orders.relevantDocs}</h2>
          <ul className="divide-y divide-slate-100">
            {child.linkedDocLabels.map((docName) => (
              <li key={docName} className="py-2.5 flex items-center gap-2.5 text-xs text-slate-700">
                <FileText className="h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                <span className="font-mono truncate">{docName}</span>
              </li>
            ))}
          </ul>

          {child.submittedFormDetails && child.submittedFormDetails.length > 0 && (
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Submitted Application Details
              </h3>
              <dl className="space-y-1.5 text-xs">
                {child.submittedFormDetails.map((field) => (
                  <div key={field.label} className="flex items-start justify-between gap-2">
                    <dt className="text-slate-500">{field.label}</dt>
                    <dd className="font-semibold text-[#0F172A] text-right">{field.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            Internal team notes are strictly private to Owner/Admin and never appear in customer records.
          </p>
        </div>
      </div>
    </div>
  );
};

export const CheckoutPreviewPage: React.FC = () => {
  return <PaymentGatewayCheckout />;
};
