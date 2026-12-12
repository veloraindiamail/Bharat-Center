import React, {useEffect, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  AtSign,
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Home,
  Loader2,
  Lock,
  QrCode,
  Receipt,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import type {MockParentOrder} from '../data/mockPreviewData';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';

type PaymentTab = 'upi-apps' | 'qr' | 'upi-id' | 'card';
type UpiAppId = 'PhonePe' | 'Google Pay' | 'Paytm';

const UpiAppBadge: React.FC<{app: UpiAppId}> = ({app}) => {
  if (app === 'PhonePe') {
    return (
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5F259F] text-white shadow-xs"
      >
        <svg viewBox="0 0 28 28" fill="none" className="h-5 w-5">
          <path
            d="M8.5 8.5H16.2C18.6 8.5 20.2 10 20.2 12.2C20.2 14.5 18.5 16 16.1 16H12V20.5H8.8V8.5H8.5ZM12 13.3H15.6C16.6 13.3 17.2 12.8 17.2 12.1C17.2 11.4 16.6 11 15.6 11H12V13.3Z"
            fill="currentColor"
          />
        </svg>
      </span>
    );
  }
  if (app === 'Google Pay') {
    return (
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-xs"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5">
          <path
            fill="#4285F4"
            d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.5c-.2 1.2-1 2.3-2 3v2.5h3.2c1.9-1.7 3.1-4.3 3.1-7.4z"
          />
          <path
            fill="#34A853"
            d="M12 22c2.8 0 5.1-.9 6.8-2.4l-3.2-2.5c-.9.6-2.1 1-3.6 1-2.8 0-5.1-1.9-6-4.4H2.7v2.6C4.4 19.7 7.9 22 12 22z"
          />
          <path
            fill="#FBBC05"
            d="M6 13.7c-.2-.6-.3-1.2-.3-1.7s.1-1.1.3-1.7V7.7H2.7C2 9 1.6 10.5 1.6 12s.4 3 1.1 4.3l3.3-2.6z"
          />
          <path
            fill="#EA4335"
            d="M12 5.9c1.5 0 2.9.5 3.9 1.5l2.9-2.9C17.1 2.9 14.8 2 12 2 7.9 2 4.4 4.3 2.7 7.7l3.3 2.6c.9-2.5 3.2-4.4 6-4.4z"
          />
        </svg>
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00BAF2]/12 border border-[#00BAF2]/30"
    >
      <span className="font-extrabold text-[11px] tracking-tight">
        <span className="text-[#002970]">Pay</span>
        <span className="text-[#00BAF2]">tm</span>
      </span>
    </span>
  );
};

/**
 * Clean, deterministic scannable-style UPI QR vector block.
 */
const ScannableUpiQrGraphic: React.FC = () => {
  // 15x15 deterministic matrix with standard 3 finder patterns
  const pattern = [
    '111110101011111',
    '100010010010001',
    '101010111010101',
    '100010001010001',
    '111110101011111',
    '000000110000000',
    '101101011011010',
    '010010100100101',
    '110110111010110',
    '000000101001001',
    '111110010110101',
    '100010101001010',
    '101010110111101',
    '100010001000100',
    '111110101110111',
  ];

  return (
    <div className="relative inline-flex items-center justify-center rounded-2xl border-2 border-slate-200 bg-white p-3.5 shadow-xs">
      <svg
        viewBox="0 0 150 150"
        className="h-40 w-40 sm:h-44 sm:w-44"
        role="img"
        aria-label="Bharat Center UPI QR Code"
      >
        <rect width="150" height="150" fill="#FFFFFF" />
        {pattern.map((row, rIdx) =>
          row.split('').map((cell, cIdx) => {
            if (cell !== '1') return null;
            // Clear center window for Bharat Center badge
            if (rIdx >= 6 && rIdx <= 8 && cIdx >= 6 && cIdx <= 8) return null;
            return (
              <rect
                key={`${rIdx}-${cIdx}`}
                x={cIdx * 10 + 1}
                y={rIdx * 10 + 1}
                width="8.4"
                height="8.4"
                rx="1.6"
                fill="#0D2554"
              />
            );
          })
        )}
        <rect x="57" y="57" width="36" height="36" rx="8" fill="#EEF5FF" stroke="#1662D4" strokeWidth="2" />
        <text
          x="75"
          y="79"
          textAnchor="middle"
          fill="#1662D4"
          fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
          fontWeight="800"
          fontSize="13"
        >
          UPI
        </text>
      </svg>
    </div>
  );
};

export const PaymentGatewayCheckout: React.FC = () => {
  const navigate = useNavigate();
  const {pick} = useLocalization();
  const {
    basket,
    removeFromBasket,
    pendingApplicationDraft,
    placePaidOrder,
  } = usePreviewState();

  const [activeTab, setActiveTab] = useState<PaymentTab>('upi-apps');
  const [selectedUpiApp, setSelectedUpiApp] = useState<UpiAppId>('PhonePe');
  const [upiId, setUpiId] = useState('');
  const [upiVerified, setUpiVerified] = useState(false);
  const [upiError, setUpiError] = useState<string | null>(null);

  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');

  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [stage, setStage] = useState<'gateway' | 'verifying' | 'success'>('gateway');
  const [completedOrder, setCompletedOrder] = useState<MockParentOrder | null>(null);
  const [processingLabel, setProcessingLabel] = useState<string>('PhonePe / UPI');

  // Determine checkout items: prioritize the active application draft if present; otherwise use basket
  const isFromApplication = Boolean(pendingApplicationDraft);
  const checkoutItems = pendingApplicationDraft ? [pendingApplicationDraft.service] : basket;
  const totalAmount = checkoutItems.reduce((sum, s) => sum + s.placeholderAssistanceFeeInr, 0);

  const primaryServiceName = pendingApplicationDraft
    ? pendingApplicationDraft.pageTitle
    : checkoutItems.length === 1
      ? pick(checkoutItems[0].title)
      : `${checkoutItems.length} Services Selected`;

  const applicantMobile = pendingApplicationDraft?.applicantMobile ?? '+91 98XXXXXX10';

  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, [stage]);

  const handleVerifyUpi = () => {
    const trimmed = upiId.trim();
    if (!trimmed || !/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(trimmed)) {
      setUpiVerified(false);
      setUpiError('Enter a valid UPI ID (e.g., yourname@ybl or name@okicici).');
      return;
    }
    setUpiError(null);
    setUpiVerified(true);
  };

  const formatCardNumber = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handlePayNow = () => {
    setPaymentError(null);

    let modeLabel = `${selectedUpiApp} / UPI`;
    let providerShort: string = selectedUpiApp;

    if (activeTab === 'upi-apps') {
      modeLabel = `${selectedUpiApp} / UPI`;
      providerShort = selectedUpiApp;
    } else if (activeTab === 'qr') {
      modeLabel = 'UPI QR Code';
      providerShort = 'UPIQR';
    } else if (activeTab === 'upi-id') {
      const trimmed = upiId.trim();
      if (!trimmed || !trimmed.includes('@')) {
        setPaymentError('Please enter and verify your UPI ID before paying.');
        return;
      }
      modeLabel = `UPI ID (${trimmed})`;
      providerShort = 'UPI';
    } else if (activeTab === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12 || cardExpiry.length < 5 || cardCvv.length < 3 || !cardName.trim()) {
        setPaymentError('Please enter valid Card Number, Expiry (MM/YY), CVV, and Cardholder Name.');
        return;
      }
      const last4 = digits.slice(-4);
      modeLabel = `Card •••• ${last4}`;
      providerShort = 'CARD';
    }

    setProcessingLabel(modeLabel);
    setStage('verifying');

    window.setTimeout(() => {
      const created = placePaidOrder({
        draft: pendingApplicationDraft,
        applicantMobile,
        paymentModeLabel: modeLabel,
        paymentProviderShort: providerShort,
      });
      setCompletedOrder(created);
      setStage('success');
    }, 1500);
  };

  // Stage 2: Verifying Payment (1.5s)
  if (stage === 'verifying') {
    return (
      <div className="mx-auto max-w-lg py-10 sm:py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center shadow-sm space-y-5">
          <div className="relative mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-blue-50 text-[#1662D4]">
            <Loader2 className="h-9 w-9 animate-spin" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-extrabold tracking-tight text-[#0D2554]">
              Verifying Payment...
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Confirming <strong className="font-mono text-[#0D2554]">₹{totalAmount}</strong> via{' '}
              <strong className="text-[#0D2554]">{processingLabel}</strong>
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-[11px] font-medium text-slate-600">
            <Lock className="h-3.5 w-3.5 text-[#1662D4]" aria-hidden="true" />
            <span>256-bit encrypted payment verification</span>
          </div>
        </div>
      </div>
    );
  }

  // Stage 3: Payment Successful Confirmation Screen
  if (stage === 'success' && completedOrder) {
    const receiptServiceName =
      completedOrder.children.length === 1
        ? completedOrder.children[0].serviceTitle.en
        : completedOrder.children.map((c) => c.serviceTitle.en).join(', ');

    return (
      <div className="mx-auto max-w-lg py-4 sm:py-6 space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm space-y-6">
          {/* Animated Green Checkmark Badge & Warm Confirmation */}
          <div className="text-center space-y-3">
            <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-emerald-400/25 animate-ping"
              />
              <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/30">
                <Check className="h-9 w-9 stroke-[3]" aria-hidden="true" />
              </span>
            </div>

            <div className="space-y-1.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0D2554]">
                Payment Successful!
              </h1>
              <p className="mx-auto max-w-md text-xs sm:text-[13.5px] leading-relaxed font-medium text-slate-700">
                Thank you for trusting Bharat Center! Your application will be processed as soon as possible.
              </p>
            </div>
          </div>

          {/* Receipt Summary Box */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-[#1662D4]" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Payment Receipt
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Verified Paid</span>
              </span>
            </div>

            <dl className="space-y-2 text-xs sm:text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Order ID</dt>
                <dd className="font-mono font-extrabold text-[#1662D4]">{completedOrder.id}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-500 shrink-0">Service Name</dt>
                <dd className="font-semibold text-[#0D2554] text-right">{receiptServiceName}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Amount Paid</dt>
                <dd className="font-mono font-extrabold text-[#0D2554] tabular-nums">
                  ₹{completedOrder.totalSnapshotInr}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Payment Mode</dt>
                <dd className="font-semibold text-slate-800 text-right">
                  {completedOrder.paymentProvider}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Status</dt>
                <dd className="font-semibold text-emerald-700">Verified Paid</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Date & Time</dt>
                <dd className="font-mono text-[11.5px] font-medium text-slate-700">
                  {completedOrder.createdAt}
                </dd>
              </div>
            </dl>
          </div>

          {/* Bottom Dual Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#1662D4] px-4 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-[#124FAD] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Track Order in My Orders</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-[#0D2554] hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Back to Home</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Empty Basket / No Draft Guard
  if (checkoutItems.length === 0) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1662D4]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#0D2554]">No Service Selected for Payment</h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Select a service from our Services Catalogue to fill your application and pay securely.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1662D4] px-5 text-sm font-semibold text-white hover:bg-[#124FAD] transition-colors"
          >
            <span>Browse Services</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  // Stage 1: Clean, Direct Payment Gateway Page
  return (
    <div className="mx-auto max-w-xl space-y-4 pb-8">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#1662D4] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back</span>
        </button>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>100% Secure Payment</span>
        </span>
      </div>

      {/* 1. Top Compact Order Bar */}
      <section
        aria-label="Order summary"
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Order Summary
            </p>
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0D2554] leading-snug">
              {primaryServiceName}
            </h1>
            <p className="text-xs text-slate-600">
              Applicant Mobile:{' '}
              <strong className="font-mono font-semibold text-[#0D2554]">{applicantMobile}</strong>
            </p>
          </div>

          <div className="text-right shrink-0 pl-2 border-l border-slate-100">
            <p className="text-[11px] font-medium text-slate-500">Total Payable</p>
            <p className="mt-0.5 font-mono text-2xl sm:text-[26px] font-extrabold text-[#1662D4] tabular-nums leading-none">
              ₹{totalAmount}
            </p>
          </div>
        </div>

        {/* Multi-service compact list if checking out from Basket with >1 item */}
        {!isFromApplication && checkoutItems.length > 1 && (
          <ul className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
            {checkoutItems.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-1.5 text-xs"
              >
                <span className="font-medium text-slate-700 truncate">{pick(item.title)}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono font-bold text-[#0D2554] tabular-nums">
                    ₹{item.placeholderAssistanceFeeInr}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFromBasket(item.id)}
                    aria-label={`Remove ${pick(item.title)}`}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 2. Interactive Payment Options Card */}
      <section
        aria-label="Payment options"
        className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden divide-y divide-slate-200"
      >
        <div className="px-4 py-3.5 sm:px-5 bg-slate-50/70">
          <h2 className="text-sm font-bold text-[#0D2554]">Choose Payment Method</h2>
        </div>

        {/* Option 1: UPI Apps (Recommended) */}
        <div>
          <button
            type="button"
            onClick={() => {
              setActiveTab('upi-apps');
              setPaymentError(null);
            }}
            aria-expanded={activeTab === 'upi-apps'}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 sm:px-5 text-left hover:bg-slate-50/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  activeTab === 'upi-apps'
                    ? 'bg-blue-50 text-[#1662D4]'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Smartphone className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#0D2554]">UPI Apps</span>
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200/70">
                    Recommended
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">PhonePe, Google Pay, Paytm</p>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                activeTab === 'upi-apps' ? 'rotate-180 text-[#1662D4]' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {activeTab === 'upi-apps' && (
            <div className="px-4 pb-4 pt-1 sm:px-5">
              <div className="grid grid-cols-3 gap-2.5">
                {(['PhonePe', 'Google Pay', 'Paytm'] as UpiAppId[]).map((app) => {
                  const selected = selectedUpiApp === app;
                  return (
                    <button
                      key={app}
                      type="button"
                      onClick={() => setSelectedUpiApp(app)}
                      aria-pressed={selected}
                      className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 p-3 transition-all cursor-pointer ${
                        selected
                          ? 'border-[#1662D4] bg-blue-50/50 shadow-2xs'
                          : 'border-slate-200 bg-white hover:border-blue-300'
                      }`}
                    >
                      {selected && (
                        <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#1662D4] text-white">
                          <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                        </span>
                      )}
                      <UpiAppBadge app={app} />
                      <span className="text-xs font-bold text-[#0D2554]">{app}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Option 2: Scan & Pay QR Code */}
        <div>
          <button
            type="button"
            onClick={() => {
              setActiveTab('qr');
              setPaymentError(null);
            }}
            aria-expanded={activeTab === 'qr'}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 sm:px-5 text-left hover:bg-slate-50/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  activeTab === 'qr'
                    ? 'bg-blue-50 text-[#1662D4]'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <QrCode className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="text-sm font-bold text-[#0D2554]">Scan &amp; Pay QR Code</span>
                <p className="text-[11px] text-slate-500">Instant payment using any UPI scanner</p>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                activeTab === 'qr' ? 'rotate-180 text-[#1662D4]' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {activeTab === 'qr' && (
            <div className="px-4 pb-5 pt-2 sm:px-5 text-center space-y-3">
              <ScannableUpiQrGraphic />
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#0D2554]">
                  Scan using any UPI app (PhonePe, GPay, Paytm)
                </p>
                <p className="text-xs text-slate-600">
                  Payable Amount:{' '}
                  <strong className="font-mono text-sm font-extrabold text-[#1662D4]">
                    ₹{totalAmount}
                  </strong>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Option 3: Enter UPI ID */}
        <div>
          <button
            type="button"
            onClick={() => {
              setActiveTab('upi-id');
              setPaymentError(null);
            }}
            aria-expanded={activeTab === 'upi-id'}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 sm:px-5 text-left hover:bg-slate-50/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  activeTab === 'upi-id'
                    ? 'bg-blue-50 text-[#1662D4]'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <AtSign className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="text-sm font-bold text-[#0D2554]">Enter UPI ID</span>
                <p className="text-[11px] text-slate-500">yourname@ybl, @okicici, @paytm</p>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                activeTab === 'upi-id' ? 'rotate-180 text-[#1662D4]' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {activeTab === 'upi-id' && (
            <div className="px-4 pb-4 pt-1 sm:px-5 space-y-2">
              <label htmlFor="upi-id-input" className="block text-xs font-semibold text-slate-700">
                UPI ID / VPA
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="upi-id-input"
                  type="text"
                  value={upiId}
                  onChange={(e) => {
                    setUpiId(e.target.value);
                    setUpiVerified(false);
                    setUpiError(null);
                    setPaymentError(null);
                  }}
                  placeholder="yourname@ybl / @okicici"
                  className="h-10.5 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0D2554] placeholder:text-slate-400 focus:border-[#1662D4] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleVerifyUpi}
                  className={`inline-flex h-10.5 shrink-0 items-center gap-1 rounded-xl px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                    upiVerified
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                      : 'bg-blue-50 text-[#1662D4] border border-blue-200 hover:bg-blue-100'
                  }`}
                >
                  {upiVerified ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Verified</span>
                    </>
                  ) : (
                    <span>Verify</span>
                  )}
                </button>
              </div>
              {upiError && <p className="text-xs font-medium text-red-600">{upiError}</p>}
              {upiVerified && (
                <p className="text-xs font-medium text-emerald-700">
                  UPI ID verified and ready for instant payment.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Option 4: Credit / Debit Card */}
        <div>
          <button
            type="button"
            onClick={() => {
              setActiveTab('card');
              setPaymentError(null);
            }}
            aria-expanded={activeTab === 'card'}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 sm:px-5 text-left hover:bg-slate-50/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  activeTab === 'card'
                    ? 'bg-blue-50 text-[#1662D4]'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <CreditCard className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="text-sm font-bold text-[#0D2554]">Credit / Debit Card</span>
                <p className="text-[11px] text-slate-500">Visa, Mastercard, RuPay</p>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                activeTab === 'card' ? 'rotate-180 text-[#1662D4]' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {activeTab === 'card' && (
            <div className="px-4 pb-4 pt-1 sm:px-5 space-y-3">
              <div>
                <label htmlFor="card-number" className="block text-xs font-semibold text-slate-700 mb-1">
                  Card Number
                </label>
                <input
                  id="card-number"
                  type="text"
                  inputMode="numeric"
                  value={cardNumber}
                  onChange={(e) => {
                    setCardNumber(formatCardNumber(e.target.value));
                    setPaymentError(null);
                  }}
                  placeholder="1234 5678 9012 3456"
                  className="h-10.5 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm text-[#0D2554] placeholder:text-slate-400 focus:border-[#1662D4] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="card-expiry" className="block text-xs font-semibold text-slate-700 mb-1">
                    Expiry (MM/YY)
                  </label>
                  <input
                    id="card-expiry"
                    type="text"
                    inputMode="numeric"
                    value={cardExpiry}
                    onChange={(e) => {
                      setCardExpiry(formatExpiry(e.target.value));
                      setPaymentError(null);
                    }}
                    placeholder="MM/YY"
                    className="h-10.5 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm text-[#0D2554] placeholder:text-slate-400 focus:border-[#1662D4] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="card-cvv" className="block text-xs font-semibold text-slate-700 mb-1">
                    CVV
                  </label>
                  <input
                    id="card-cvv"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => {
                      setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4));
                      setPaymentError(null);
                    }}
                    placeholder="•••"
                    className="h-10.5 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm text-[#0D2554] placeholder:text-slate-400 focus:border-[#1662D4] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="card-holder" className="block text-xs font-semibold text-slate-700 mb-1">
                  Cardholder Name
                </label>
                <input
                  id="card-holder"
                  type="text"
                  value={cardName}
                  onChange={(e) => {
                    setCardName(e.target.value);
                    setPaymentError(null);
                  }}
                  placeholder="Name as printed on card"
                  className="h-10.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0D2554] placeholder:text-slate-400 focus:border-[#1662D4] focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Inline Payment Validation Error */}
      {paymentError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{paymentError}</span>
        </div>
      )}

      {/* 3. Bottom Full-Width Pay Button */}
      <button
        type="button"
        onClick={handlePayNow}
        className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#1662D4] px-5 text-[15px] font-bold text-white shadow-md shadow-blue-600/25 hover:bg-[#124FAD] active:scale-[0.99] transition-all cursor-pointer"
      >
        <ShieldCheck className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
        <span>Pay ₹{totalAmount} Securely →</span>
      </button>
    </div>
  );
};
