import React, {useMemo, useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  FileText,
  ListFilter,
  LogIn,
  Package,
  Receipt,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import {
  type MockChildServiceOrder,
  type MockParentOrder,
} from '../data/mockPreviewData';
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

type OrderFilterTab = 'all' | 'active' | 'completed';

function isOrderCompleted(parent: MockParentOrder): boolean {
  return (
    parent.children.length > 0 &&
    parent.children.every((child) => child.status === 'Completed')
  );
}

function isOrderCancelled(parent: MockParentOrder): boolean {
  return (
    parent.children.length > 0 &&
    parent.children.every((child) =>
      ['Rejected / Unable to Process', 'Cancelled'].includes(child.status)
    )
  );
}

function matchesParentOrderTab(parent: MockParentOrder, tab: OrderFilterTab): boolean {
  if (tab === 'all') return true;
  if (tab === 'completed') return isOrderCompleted(parent);
  return !isOrderCompleted(parent) && !isOrderCancelled(parent);
}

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

interface OrderUiLabels {
  all: string;
  active: string;
  completed: string;
  serviceMany: string;
  receipt: string;
  activityTimeline: string;
  submittedDocuments: string;
  applicationDetails: string;
  noEventsYet: string;
  noDocsYet: string;
  servicesLabel: string;
  paymentRefLabel: string;
  privacyNote: string;
  cancelledLabel: string;
  closeReceipt: string;
}

const ORDER_UI_LABELS: Record<string, OrderUiLabels> = {
  en: {
    all: 'All',
    active: 'Active',
    completed: 'Completed',
    serviceMany: 'Services',
    receipt: 'Receipt',
    activityTimeline: 'Activity Timeline',
    submittedDocuments: 'Submitted Documents',
    applicationDetails: 'Submitted Details',
    noEventsYet: 'Updates will appear here as your order progresses.',
    noDocsYet: 'No documents attached yet.',
    servicesLabel: 'Services',
    paymentRefLabel: 'Payment Ref',
    privacyNote: 'Your uploaded documents stay private and accessible only to you and our processing team.',
    cancelledLabel: 'Cancelled',
    closeReceipt: 'Close',
  },
  hi: {
    all: 'सभी',
    active: 'सक्रिय',
    completed: 'पूर्ण',
    serviceMany: 'सेवाएँ',
    receipt: 'रसीद',
    activityTimeline: 'गतिविधि समयरेखा',
    submittedDocuments: 'जमा किए गए दस्तावेज़',
    applicationDetails: 'जमा विवरण',
    noEventsYet: 'ऑर्डर आगे बढ़ने पर अपडेट यहाँ दिखाई देंगे।',
    noDocsYet: 'अभी कोई दस्तावेज़ संलग्न नहीं है।',
    servicesLabel: 'सेवाएँ',
    paymentRefLabel: 'भुगतान संदर्भ',
    privacyNote: 'आपके अपलोड किए गए दस्तावेज़ सुरक्षित और निजी रहते हैं।',
    cancelledLabel: 'रद्द',
    closeReceipt: 'बंद करें',
  },
  mr: {
    all: 'सर्व',
    active: 'सक्रिय',
    completed: 'पूर्ण',
    serviceMany: 'सेवा',
    receipt: 'पावती',
    activityTimeline: 'हालचाल वेळरेषा',
    submittedDocuments: 'सादर केलेली कागदपत्रे',
    applicationDetails: 'सादर तपशील',
    noEventsYet: 'ऑर्डर पुढे सरकल्यावर अपडेट येथे दिसतील.',
    noDocsYet: 'अद्याप कोणतेही कागदपत्र जोडलेले नाही.',
    servicesLabel: 'सेवा',
    paymentRefLabel: 'पेमेंट संदर्भ',
    privacyNote: 'तुमची अपलोड केलेली कागदपत्रे सुरक्षित आणि खाजगी राहतात.',
    cancelledLabel: 'रद्द',
    closeReceipt: 'बंद करा',
  },
  bn: {
    all: 'সব',
    active: 'সক্রিয়',
    completed: 'সম্পন্ন',
    serviceMany: 'পরিষেবা',
    receipt: 'রসিদ',
    activityTimeline: 'কার্যকলাপ সময়রেখা',
    submittedDocuments: 'জমা দেওয়া নথি',
    applicationDetails: 'জমা দেওয়া তথ্য',
    noEventsYet: 'অর্ডার এগোলে আপডেট এখানে দেখা যাবে।',
    noDocsYet: 'এখনও কোনো নথি যুক্ত করা হয়নি।',
    servicesLabel: 'পরিষেবা',
    paymentRefLabel: 'পেমেন্ট রেফারেন্স',
    privacyNote: 'আপনার আপলোড করা নথি নিরাপদ ও গোপন রাখা হয়।',
    cancelledLabel: 'বাতিল',
    closeReceipt: 'বন্ধ করুন',
  },
  ta: {
    all: 'அனைத்தும்',
    active: 'செயலில்',
    completed: 'முடிந்தது',
    serviceMany: 'சேவைகள்',
    receipt: 'ரசீது',
    activityTimeline: 'செயல்பாட்டு காலவரிசை',
    submittedDocuments: 'சமர்ப்பித்த ஆவணங்கள்',
    applicationDetails: 'சமர்ப்பித்த விவரங்கள்',
    noEventsYet: 'ஆர்டர் முன்னேறும் போது புதுப்பிப்புகள் இங்கே தோன்றும்.',
    noDocsYet: 'ஆவணங்கள் எதுவும் இணைக்கப்படவில்லை.',
    servicesLabel: 'சேவைகள்',
    paymentRefLabel: 'கட்டண குறிப்பு',
    privacyNote: 'உங்கள் ஆவணங்கள் பாதுகாப்பாகவும் தனிப்பட்டதாகவும் வைக்கப்படுகின்றன.',
    cancelledLabel: 'ரத்து',
    closeReceipt: 'மூடு',
  },
  te: {
    all: 'అన్నీ',
    active: 'యాక్టివ్',
    completed: 'పూర్తయింది',
    serviceMany: 'సేవలు',
    receipt: 'రసీదు',
    activityTimeline: 'కార్యకలాపాల టైమ్‌లైన్',
    submittedDocuments: 'సమర్పించిన పత్రాలు',
    applicationDetails: 'సమర్పించిన వివరాలు',
    noEventsYet: 'ఆర్డర్ పురోగమిస్తున్న కొద్దీ అప్‌డేట్లు ఇక్కడ కనిపిస్తాయి.',
    noDocsYet: 'ఇంకా పత్రాలు జత చేయబడలేదు.',
    servicesLabel: 'సేవలు',
    paymentRefLabel: 'చెల్లింపు రిఫరెన్స్',
    privacyNote: 'మీ అప్‌లోడ్ చేసిన పత్రాలు సురక్షితంగా మరియు గోప్యంగా ఉంటాయి.',
    cancelledLabel: 'రద్దు',
    closeReceipt: 'మూసివేయి',
  },
  gu: {
    all: 'બધા',
    active: 'સક્રિય',
    completed: 'પૂર્ણ',
    serviceMany: 'સેવાઓ',
    receipt: 'રસીદ',
    activityTimeline: 'પ્રવૃત્તિ સમયરેખા',
    submittedDocuments: 'સબમિટ કરેલા દસ્તાવેજો',
    applicationDetails: 'સબમિટ કરેલી વિગતો',
    noEventsYet: 'ઓર્ડર આગળ વધતા અપડેટ્સ અહીં દેખાશે.',
    noDocsYet: 'હજી કોઈ દસ્તાવેજ જોડેલ નથી.',
    servicesLabel: 'સેવાઓ',
    paymentRefLabel: 'ચુકવણી સંદર્ભ',
    privacyNote: 'તમારા અપલોડ કરેલા દસ્તાવેજો સુરક્ષિત અને ખાનગી રહે છે.',
    cancelledLabel: 'રદ',
    closeReceipt: 'બંધ કરો',
  },
  kn: {
    all: 'ಎಲ್ಲಾ',
    active: 'ಸಕ್ರಿಯ',
    completed: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
    serviceMany: 'ಸೇವೆಗಳು',
    receipt: 'ರಸೀದಿ',
    activityTimeline: 'ಚಟುವಟಿಕೆ ಟೈಮ್‌ಲೈನ್',
    submittedDocuments: 'ಸಲ್ಲಿಸಿದ ದಾಖಲೆಗಳು',
    applicationDetails: 'ಸಲ್ಲಿಸಿದ ವಿವರಗಳು',
    noEventsYet: 'ಆರ್ಡರ್ ಮುಂದುವರಿದಂತೆ ನವೀಕರಣಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
    noDocsYet: 'ಇನ್ನೂ ಯಾವುದೇ ದಾಖಲೆ ಜೋಡಿಸಿಲ್ಲ.',
    servicesLabel: 'ಸೇವೆಗಳು',
    paymentRefLabel: 'ಪಾವತಿ ಉಲ್ಲೇಖ',
    privacyNote: 'ನಿಮ್ಮ ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ದಾಖಲೆಗಳು ಸುರಕ್ಷಿತವಾಗಿರುತ್ತವೆ.',
    cancelledLabel: 'ರದ್ದು',
    closeReceipt: 'ಮುಚ್ಚಿ',
  },
  ml: {
    all: 'എല്ലാം',
    active: 'സജീവം',
    completed: 'പൂർത്തിയായി',
    serviceMany: 'സേവനങ്ങൾ',
    receipt: 'രസീത്',
    activityTimeline: 'പ്രവർത്തന സമയരേഖ',
    submittedDocuments: 'സമർപ്പിച്ച രേഖകൾ',
    applicationDetails: 'സമർപ്പിച്ച വിവരങ്ങൾ',
    noEventsYet: 'ഓർഡർ പുരോഗമിക്കുമ്പോൾ അപ്ഡേറ്റുകൾ ഇവിടെ കാണാം.',
    noDocsYet: 'രേഖകളൊന്നും ചേർത്തിട്ടില്ല.',
    servicesLabel: 'സേവനങ്ങൾ',
    paymentRefLabel: 'പേയ്‌മെന്റ് റഫറൻസ്',
    privacyNote: 'നിങ്ങൾ അപ്‌ലോഡ് ചെയ്ത രേഖകൾ സുരക്ഷിതവും സ്വകാര്യവുമാണ്.',
    cancelledLabel: 'റദ്ദാക്കി',
    closeReceipt: 'അടയ്ക്കുക',
  },
  pa: {
    all: 'ਸਾਰੇ',
    active: 'ਸਰਗਰਮ',
    completed: 'ਮੁਕੰਮਲ',
    serviceMany: 'ਸੇਵਾਵਾਂ',
    receipt: 'ਰਸੀਦ',
    activityTimeline: 'ਗਤੀਵਿਧੀ ਸਮਾਂ-ਰੇਖਾ',
    submittedDocuments: 'ਜਮ੍ਹਾਂ ਕੀਤੇ ਦਸਤਾਵੇਜ਼',
    applicationDetails: 'ਜਮ੍ਹਾਂ ਵੇਰਵੇ',
    noEventsYet: 'ਆਰਡਰ ਅੱਗੇ ਵਧਣ ਤੇ ਅੱਪਡੇਟ ਇੱਥੇ ਦਿਖਣਗੇ।',
    noDocsYet: 'ਹਾਲੇ ਕੋਈ ਦਸਤਾਵੇਜ਼ ਨਹੀਂ ਜੋੜਿਆ ਗਿਆ।',
    servicesLabel: 'ਸੇਵਾਵਾਂ',
    paymentRefLabel: 'ਭੁਗਤਾਨ ਹਵਾਲਾ',
    privacyNote: 'ਤੁਹਾਡੇ ਅੱਪਲੋਡ ਕੀਤੇ ਦਸਤਾਵੇਜ਼ ਸੁਰੱਖਿਅਤ ਅਤੇ ਨਿੱਜੀ ਰਹਿੰਦੇ ਹਨ।',
    cancelledLabel: 'ਰੱਦ',
    closeReceipt: 'ਬੰਦ ਕਰੋ',
  },
  or: {
    all: 'ସମସ୍ତ',
    active: 'ସକ୍ରିୟ',
    completed: 'ସମ୍ପୂର୍ଣ୍ଣ',
    serviceMany: 'ସେବାଗୁଡ଼ିକ',
    receipt: 'ରସିଦ',
    activityTimeline: 'କାର୍ଯ୍ୟକଳାପ ସମୟରେଖା',
    submittedDocuments: 'ଦାଖଲ ନଥିପତ୍ର',
    applicationDetails: 'ଦାଖଲ ବିବରଣୀ',
    noEventsYet: 'ଅର୍ଡର ଆଗକୁ ବଢ଼ିଲେ ଅପଡେଟ୍ ଏଠାରେ ଦେଖାଯିବ।',
    noDocsYet: 'ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ନଥି ଯୋଡ଼ାଯାଇ ନାହିଁ।',
    servicesLabel: 'ସେବାଗୁଡ଼ିକ',
    paymentRefLabel: 'ପେମେଣ୍ଟ ରେଫରେନ୍ସ',
    privacyNote: 'ଆପଣଙ୍କ ଅପଲୋଡ୍ ନଥିପତ୍ର ସୁରକ୍ଷିତ ଓ ବ୍ୟକ୍ତିଗତ ରହେ।',
    cancelledLabel: 'ବାତିଲ',
    closeReceipt: 'ବନ୍ଦ କରନ୍ତୁ',
  },
  as: {
    all: 'সকলো',
    active: 'সক্ৰিয়',
    completed: 'সম্পূৰ্ণ',
    serviceMany: 'সেৱাসমূহ',
    receipt: 'ৰছিদ',
    activityTimeline: 'কাৰ্যকলাপ সময়ৰেখা',
    submittedDocuments: 'জমা দিয়া নথি',
    applicationDetails: 'জমা দিয়া বিৱৰণ',
    noEventsYet: 'অৰ্ডাৰ আগবাঢ়িলে আপডেট ইয়াত দেখা যাব।',
    noDocsYet: 'এতিয়ালৈকে কোনো নথি সংলগ্ন হোৱা নাই।',
    servicesLabel: 'সেৱাসমূহ',
    paymentRefLabel: 'পেমেণ্ট ৰেফাৰেন্স',
    privacyNote: 'আপোনাৰ আপলোড কৰা নথিসমূহ সুৰক্ষিত আৰু ব্যক্তিগত।',
    cancelledLabel: 'বাতিল',
    closeReceipt: 'বন্ধ কৰক',
  },
  ur: {
    all: 'سب',
    active: 'فعال',
    completed: 'مکمل',
    serviceMany: 'خدمات',
    receipt: 'رسید',
    activityTimeline: 'سرگرمی ٹائم لائن',
    submittedDocuments: 'جمع کرائی گئی دستاویزات',
    applicationDetails: 'جمع کرائی گئی تفصیلات',
    noEventsYet: 'آرڈر آگے بڑھنے پر اپ ڈیٹس یہاں نظر آئیں گی۔',
    noDocsYet: 'ابھی کوئی دستاویز منسلک نہیں ہے۔',
    servicesLabel: 'خدمات',
    paymentRefLabel: 'ادائیگی حوالہ',
    privacyNote: 'آپ کی اپ لوڈ کی گئی دستاویزات محفوظ اور نجی رہتی ہیں۔',
    cancelledLabel: 'منسوخ',
    closeReceipt: 'بند کریں',
  },
  mai: {
    all: 'सब',
    active: 'सक्रिय',
    completed: 'पूर्ण',
    serviceMany: 'सेवासभ',
    receipt: 'रसीद',
    activityTimeline: 'गतिविधि समयरेखा',
    submittedDocuments: 'जमा कएल दस्तावेज़',
    applicationDetails: 'जमा विवरण',
    noEventsYet: 'ऑर्डर आगू बढ़ला पर अपडेट एतय देखाएत।',
    noDocsYet: 'एखन कोनो दस्तावेज़ नहि जुड़ल अछि।',
    servicesLabel: 'सेवासभ',
    paymentRefLabel: 'पेमेंट संदर्भ',
    privacyNote: 'अहाँक अपलोड कएल दस्तावेज़ सुरक्षित आ निजी रहैत अछि।',
    cancelledLabel: 'रद्द',
    closeReceipt: 'बंद करू',
  },
  kok: {
    all: 'सगळे',
    active: 'सक्रीय',
    completed: 'पूर्ण',
    serviceMany: 'सेवा',
    receipt: 'पावती',
    activityTimeline: 'हालचाल वेळवळेरी',
    submittedDocuments: 'दिल्याली कागदपत्रां',
    applicationDetails: 'दिल्ले तपशील',
    noEventsYet: 'ऑर्डर मुखार वता तशे अपडेट हांगा दिसतले.',
    noDocsYet: 'अजून कोणूय कागद जोडिल्लो ना.',
    servicesLabel: 'सेवा',
    paymentRefLabel: 'पेमेंट संदर्भ',
    privacyNote: 'तुमचीं अपलोड केल्लीं कागदपत्रां सुरक्षित आनी खाजगी उरतात.',
    cancelledLabel: 'रद्द',
    closeReceipt: 'बंद करात',
  },
};

export const OrdersListPage: React.FC = () => {
  const {locale, t, pick} = useLocalization();
  const labels = ORDER_UI_LABELS[locale] ?? ORDER_UI_LABELS.en;
  const {
    authUser,
    orders,
    refreshOrdersFromStorage,
    setPendingServiceToApply,
    setReturnPage,
  } = usePreviewState();
  const [tab, setTab] = useState<OrderFilterTab>('all');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const handleRetryFetch = () => {
    setIsLoading(true);
    setLoadError(null);
    window.setTimeout(() => {
      refreshOrdersFromStorage();
      setIsLoading(false);
    }, 250);
  };

  const counts = useMemo(
    () => ({
      all: orders.length,
      active: orders.filter((parent) => matchesParentOrderTab(parent, 'active')).length,
      completed: orders.filter((parent) => matchesParentOrderTab(parent, 'completed')).length,
    }),
    [orders]
  );

  const filterTabs: Array<{id: OrderFilterTab; label: string; count: number}> = useMemo(
    () => [
      {id: 'all', label: labels.all, count: counts.all},
      {id: 'active', label: labels.active, count: counts.active},
      {id: 'completed', label: labels.completed, count: counts.completed},
    ],
    [counts, labels]
  );

  const filteredParents = useMemo(
    () => orders.filter((parent) => matchesParentOrderTab(parent, tab)),
    [orders, tab]
  );

  return (
    <div className="mx-auto max-w-3xl lg:max-w-4xl space-y-5 pb-6">
      {/* Clean, clutter-free Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#0D2554]">
          {t.orders.pageTitle}
        </h1>

        {authUser && orders.length > 0 && (
          <div
            role="tablist"
            aria-label="Filter orders"
            className="inline-flex w-full sm:w-auto items-center rounded-xl bg-[#EAF0F7] p-1"
          >
            {filterTabs.map((item) => {
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setTab(item.id)}
                  className={`flex-1 sm:flex-none inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3.5 text-xs sm:text-[13px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#0D2554] shadow-xs'
                      : 'text-[#475569] hover:text-[#0D2554]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? 'text-[#1662D4]' : 'text-[#64748B]'
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Orders Content */}
      <div className="space-y-2.5">
        {!authUser ? (
          <div className="rounded-2xl border border-[#E2EAF4] bg-white px-6 py-10 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#1662D4]">
              <Package className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#0D2554]">{t.orders.guestTitle}</h2>
              <p className="text-xs sm:text-sm text-[#64748B] max-w-sm mx-auto">
                {t.orders.guestSubtitle}
              </p>
            </div>
            <Link
              to="/signup"
              onClick={() => {
                setPendingServiceToApply(null);
                setReturnPage('/orders');
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1662D4] px-5 text-sm font-semibold text-white hover:bg-[#124FAD] transition-colors"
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
                className="rounded-2xl border border-[#E2EAF4] bg-white px-4 py-4 animate-pulse flex items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="h-4 w-40 rounded bg-slate-200" />
                  <div className="h-3.5 w-28 rounded bg-slate-100" />
                </div>
                <div className="space-y-2 shrink-0 flex flex-col items-end">
                  <div className="h-4 w-12 rounded bg-slate-200" />
                  <div className="h-5 w-20 rounded-full bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-white p-6 text-center space-y-3"
          >
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-sm font-bold text-[#0D2554]">{t.orders.unableToLoadTitle}</h2>
            <p className="text-xs text-[#64748B] max-w-sm mx-auto">{loadError}</p>
            <button
              type="button"
              onClick={handleRetryFetch}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1662D4] px-4 text-xs font-semibold text-white hover:bg-[#124FAD] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.orders.retry}</span>
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-[#E2EAF4] bg-white px-6 py-10 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#1662D4]">
              <Package className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#0D2554]">{t.orders.emptyTitle}</h2>
              <p className="text-xs sm:text-sm text-[#64748B] max-w-sm mx-auto">
                {t.orders.emptyMessage}
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1662D4] px-5 text-sm font-semibold text-white hover:bg-[#124FAD] transition-colors"
            >
              <span>{t.orders.browseServices}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : filteredParents.length === 0 ? (
          <div className="rounded-2xl border border-[#E2EAF4] bg-white p-8 text-center space-y-3">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#1662D4]">
              <ListFilter className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0D2554]">{t.orders.noMatchingTitle}</h2>
              <p className="mt-0.5 text-xs text-[#64748B]">{t.orders.emptyFiltered}</p>
            </div>
            <button
              type="button"
              onClick={() => setTab('all')}
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#1662D4] px-4 text-xs font-semibold text-white hover:bg-[#124FAD] transition-colors cursor-pointer"
            >
              {t.orders.resetFilter}
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredParents.map((parent) => {
              const completed = isOrderCompleted(parent);
              const cancelled = isOrderCancelled(parent);
              const serviceSummary =
                parent.children.length === 1
                  ? pick(parent.children[0].serviceTitle)
                  : `${parent.children.length} ${labels.serviceMany}`;

              return (
                <Link
                  key={parent.id}
                  to={`/orders/${parent.id}`}
                  aria-label={`${parent.id} — ${serviceSummary}`}
                  className="group flex min-h-[72px] items-center justify-between gap-3 sm:gap-4 rounded-2xl border border-[#E2EAF4] bg-white px-4 py-3.5 sm:px-5 sm:py-4 transition-all hover:border-[#93C5FD] hover:shadow-[0_4px_16px_-8px_rgba(22,98,212,0.2)] active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1662D4]"
                >
                  {/* Left: Order ID, Date & Time, Concise Service Summary */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-mono text-sm font-bold tracking-tight text-[#0D2554] group-hover:text-[#1662D4] transition-colors">
                        {parent.id}
                      </span>
                      <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                      <span className="text-xs text-[#64748B] whitespace-nowrap">
                        {parent.createdAt}
                      </span>
                    </div>
                    <p className="truncate text-[13px] sm:text-sm font-medium text-[#334155]">
                      {serviceSummary}
                    </p>
                  </div>

                  {/* Right: Total Amount, Single Status Badge, Chevron */}
                  <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
                    <div className="flex flex-col items-end gap-1">
                      <span className="font-mono text-sm sm:text-[15px] font-bold text-[#0D2554] tabular-nums">
                        ₹{parent.totalSnapshotInr}
                      </span>
                      {completed ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#E8F8EF] px-2 py-0.5 text-[11px] font-semibold text-[#15803D] whitespace-nowrap">
                          <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{t.orders.completedBadge}</span>
                        </span>
                      ) : cancelled ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 whitespace-nowrap">
                          <XCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{labels.cancelledLabel}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#EEF5FF] px-2 py-0.5 text-[11px] font-semibold text-[#1662D4] whitespace-nowrap">
                          <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{t.orders.inProgressBadge}</span>
                        </span>
                      )}
                    </div>

                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-[#94A3B8] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#1662D4]"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Slim Support Row */}
      <footer className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2EAF4] bg-white px-4 py-3 sm:px-5">
        <p className="text-xs sm:text-[13px] text-[#64748B] min-w-0 truncate">
          <strong className="font-semibold text-[#0D2554]">{t.orders.needHelp}</strong>{' '}
          <span>{t.orders.contactSupportTeam}</span>
        </p>

        <Link
          to="/support"
          className="inline-flex min-h-[36px] shrink-0 items-center justify-center rounded-lg border border-[#CBD9EC] bg-white px-3 text-xs font-semibold text-[#0D2554] hover:border-[#1662D4] hover:text-[#1662D4] transition-colors whitespace-nowrap"
        >
          {t.orders.contactUs}
        </Link>
      </footer>
    </div>
  );
};

interface OrderDetailViewProps {
  parentOrderId?: string;
  initialChildOrderId?: string;
}

const OrderDetailView: React.FC<OrderDetailViewProps> = ({
  parentOrderId,
  initialChildOrderId,
}) => {
  const navigate = useNavigate();
  const {locale, t, pick} = useLocalization();
  const labels = ORDER_UI_LABELS[locale] ?? ORDER_UI_LABELS.en;
  const {orders} = usePreviewState();
  const [showReceipt, setShowReceipt] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState(false);

  const parent = orders.find((o) => o.id === parentOrderId);

  const activeChild: MockChildServiceOrder | undefined = useMemo(() => {
    if (!parent || parent.children.length === 0) return undefined;
    if (initialChildOrderId) {
      return parent.children.find((c) => c.id === initialChildOrderId) ?? parent.children[0];
    }
    return parent.children[0];
  }, [parent, initialChildOrderId]);

  if (!parent || !activeChild) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#E2EAF4] bg-white p-8 text-center space-y-3">
        <p className="text-base font-bold text-[#0D2554]">
          {parent ? t.orders.childOrderNotFound : t.orders.orderNotFound}
        </p>
        <Link
          to="/orders"
          className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#1662D4] px-4 text-xs font-semibold text-white hover:bg-[#124FAD] transition-colors"
        >
          {t.orders.backToMyOrders}
        </Link>
      </div>
    );
  }

  const handleSelectService = (childId: string) => {
    setDownloadNotice(false);
    navigate(`/orders/${parent.id}/service/${childId}`, {replace: true});
  };

  const hasMultipleServices = parent.children.length > 1;
  const locationText = [parent.customerDistrict, parent.customerState].filter(Boolean).join(', ');

  return (
    <div className="mx-auto max-w-3xl lg:max-w-4xl space-y-4 sm:space-y-5 pb-6">
      {/* Back Link */}
      <Link
        to="/orders"
        className="inline-flex min-h-[36px] items-center gap-1.5 text-xs sm:text-[13px] font-medium text-[#475569] hover:text-[#1662D4] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{t.orders.pageTitle}</span>
      </Link>

      {/* Level 2 Header: Order ID, Date, Total Amount, Compact Receipt Action */}
      <section className="rounded-2xl border border-[#E2EAF4] bg-white p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h1 className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-[#0D2554]">
              {parent.id}
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B]">
              <span>{parent.createdAt}</span>
              {locationText && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{locationText}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <PaymentStatusBadge paymentStatus={parent.paymentStatus} />
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div className="text-right">
              <p className="font-mono text-xl sm:text-2xl font-bold text-[#0D2554] tabular-nums">
                ₹{parent.totalSnapshotInr}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowReceipt((prev) => !prev)}
              aria-expanded={showReceipt}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                showReceipt
                  ? 'border-[#1662D4] bg-[#EEF5FF] text-[#1662D4]'
                  : 'border-[#CBD9EC] bg-white text-[#0D2554] hover:border-[#1662D4] hover:text-[#1662D4]'
              }`}
            >
              {showReceipt ? (
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{showReceipt ? labels.closeReceipt : labels.receipt}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Compact Receipt Summary */}
        {showReceipt && (
          <div className="rounded-xl border border-[#E2EAF4] bg-[#F8FBFF] p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2EAF4] pb-2.5">
              <span className="font-semibold text-[#0D2554]">{t.orders.receiptSummary}</span>
              <span className="text-[#64748B]">{t.orders.immutableSnapshot}</span>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
              {parent.receiptRef && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#64748B]">{t.orders.receiptRef}</dt>
                  <dd className="font-mono font-semibold text-[#0D2554]">{parent.receiptRef}</dd>
                </div>
              )}
              {parent.paymentReference && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#64748B]">{labels.paymentRefLabel}</dt>
                  <dd className="font-mono font-semibold text-[#0D2554] truncate max-w-[180px]">
                    {parent.paymentReference}
                  </dd>
                </div>
              )}
            </dl>

            <div className="border-t border-[#E2EAF4] pt-2.5 space-y-1.5">
              {parent.children.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <span className="text-[#334155] truncate">
                    {pick(item.serviceTitle)}{' '}
                    <span className="font-mono text-[11px] text-[#64748B]">({item.id})</span>
                  </span>
                  <span className="font-mono font-semibold text-[#0D2554] tabular-nums shrink-0">
                    ₹{item.feeSnapshotInr}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Multi-Service Switchable Tabs (shown only for 2+ services in one checkout) */}
      {hasMultipleServices && (
        <nav
          aria-label={labels.servicesLabel}
          className="overflow-x-auto no-scrollbar -mx-1 px-1"
        >
          <div role="tablist" className="inline-flex min-w-full sm:min-w-0 items-center gap-2">
            {parent.children.map((child) => {
              const selected = child.id === activeChild.id;
              const done = child.status === 'Completed';
              return (
                <button
                  key={child.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSelectService(child.id)}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border px-3.5 text-xs sm:text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'border-[#1662D4] bg-[#1662D4] text-white shadow-xs'
                      : 'border-[#DCE6F3] bg-white text-[#334155] hover:border-[#93C5FD] hover:text-[#0D2554]'
                  }`}
                >
                  {done && (
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${selected ? 'text-white' : 'text-emerald-600'}`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="max-w-[160px] truncate">{pick(child.serviceTitle)}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Primary Tracking Card with Mobile-Safe Horizontal 5-Step Bar */}
      <section className="rounded-2xl border border-[#E2EAF4] bg-white p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h2 className="text-base sm:text-lg font-bold text-[#0D2554] leading-snug">
              {pick(activeChild.serviceTitle)}
            </h2>
            <p className="text-xs text-[#64748B]">
              <span className="font-mono font-semibold text-[#1662D4]">{activeChild.id}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{pick(activeChild.etaText)}</span>
            </p>
          </div>
          <StatusLabel status={activeChild.status} />
        </div>

        <div className="border-t border-[#EDF2F7] pt-5">
          <FiveStepHorizontalTracker
            tracker={activeChild.tracker}
            status={activeChild.status}
          />
        </div>

        {/* Action Required Banner */}
        {activeChild.missingInfoRequest && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-amber-950">{t.orders.actionRequired}</p>
                <p className="mt-0.5 text-xs sm:text-[13px] text-amber-900">
                  {pick(activeChild.missingInfoRequest)}
                </p>
              </div>
            </div>
            <Link
              to="/documents"
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl bg-[#0D2554] px-4 text-xs font-semibold text-white hover:bg-[#1662D4] transition-colors whitespace-nowrap"
            >
              {t.orders.uploadRequestedDoc}
            </Link>
          </div>
        )}

        {/* Delay Notice */}
        {activeChild.publicDelayReason && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex items-start gap-2.5 text-xs">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[#0D2554]">{t.orders.delayNotice}</p>
              <p className="mt-0.5 text-[#475569]">{pick(activeChild.publicDelayReason)}</p>
            </div>
          </div>
        )}

        {/* Final Output Deliverable */}
        {activeChild.finalOutputName && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/75 p-4 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-emerald-950">{t.orders.finalOutput}</p>
                <p className="mt-0.5 font-mono text-xs text-emerald-800 truncate">
                  {activeChild.finalOutputName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDownloadNotice(true)}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{t.orders.secureDownload}</span>
              </button>
            </div>
            {downloadNotice && (
              <p className="text-xs text-emerald-900 border-t border-emerald-200 pt-2">
                {t.orders.preparingDownload}{' '}
                <span className="font-mono">{activeChild.finalOutputName}</span>.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Activity Timeline & Submitted Documents */}
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-[#E2EAF4] bg-white p-4 sm:p-6">
          <h3 className="text-sm sm:text-base font-bold text-[#0D2554]">
            {labels.activityTimeline}
          </h3>
          {activeChild.timeline.length === 0 ? (
            <p className="mt-3 text-xs text-[#64748B]">{labels.noEventsYet}</p>
          ) : (
            <ol className="mt-4 space-y-0">
              {activeChild.timeline.map((event, idx) => {
                const isLast = idx === activeChild.timeline.length - 1;
                return (
                  <li key={event.id} className="relative flex gap-3 pb-4 last:pb-0">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[5px] top-3.5 bottom-0 w-px bg-[#E2EAF4]"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className={`mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full border-2 ${
                        isLast
                          ? 'border-[#1662D4] bg-[#1662D4]'
                          : 'border-[#93C5FD] bg-white'
                      }`}
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        <p className="text-[13px] font-semibold text-[#0D2554]">
                          {pick(event.title)}
                        </p>
                        <span className="font-mono text-[11px] text-[#64748B] shrink-0">
                          {event.timestamp}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#475569]">
                        {pick(event.detail)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-[#E2EAF4] bg-white p-4 sm:p-6 space-y-4">
          <h3 className="text-sm sm:text-base font-bold text-[#0D2554]">
            {labels.submittedDocuments}
          </h3>
          {activeChild.linkedDocLabels.length === 0 ? (
            <p className="text-xs text-[#64748B]">{labels.noDocsYet}</p>
          ) : (
            <ul className="divide-y divide-[#EDF2F7]">
              {activeChild.linkedDocLabels.map((docName) => (
                <li
                  key={docName}
                  className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0 text-xs text-[#334155]"
                >
                  <FileText className="h-4 w-4 shrink-0 text-[#1662D4]" aria-hidden="true" />
                  <span className="font-mono truncate">{docName}</span>
                </li>
              ))}
            </ul>
          )}

          {activeChild.submittedFormDetails && activeChild.submittedFormDetails.length > 0 && (
            <div className="border-t border-[#EDF2F7] pt-3.5 space-y-2">
              <h4 className="text-xs font-semibold text-[#0D2554]">
                {labels.applicationDetails}
              </h4>
              <dl className="space-y-1.5 text-xs">
                {activeChild.submittedFormDetails.map((field) => (
                  <div key={field.label} className="flex items-start justify-between gap-3">
                    <dt className="text-[#64748B]">{field.label}</dt>
                    <dd className="font-medium text-[#0D2554] text-right">{field.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <p className="border-t border-[#EDF2F7] pt-3 text-[11px] leading-relaxed text-[#64748B]">
            {labels.privacyNote}
          </p>
        </section>
      </div>
    </div>
  );
};

export const ParentOrderDetailPage: React.FC = () => {
  const {parentOrderId} = useParams();
  return <OrderDetailView parentOrderId={parentOrderId} />;
};

export const ChildOrderDetailPage: React.FC = () => {
  const {parentOrderId, childOrderId} = useParams();
  return (
    <OrderDetailView
      parentOrderId={parentOrderId}
      initialChildOrderId={childOrderId}
    />
  );
};

export const CheckoutPreviewPage: React.FC = () => {
  return <PaymentGatewayCheckout />;
};
