import React, {useEffect, useRef, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Home,
  Landmark,
  Loader2,
  Lock,
  Receipt,
  ShieldCheck,
  Smartphone,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import type {MockParentOrder} from '../data/mockPreviewData';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: {
    code?: string;
    description?: string;
    reason?: string;
  };
}

type PaymentMethodId = 'upi' | 'card' | 'netbanking' | 'wallet';

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
    method?: PaymentMethodId;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
    escape?: boolean;
    confirm_close?: boolean;
  };
  handler: (response: RazorpaySuccessResponse) => void;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: 'payment.failed', callback: (response: RazorpayFailureResponse) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

function isSyntheticMobileEmail(email?: string | null): boolean {
  if (!email) return true;
  const lower = email.toLowerCase();
  return lower.endsWith('@bharatcenter.in') || lower.endsWith('@mobile.bharatcenter.in');
}

function sanitizeContactForRazorpay(raw?: string | null): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  return '';
}

export const PaymentGatewayCheckout: React.FC = () => {
  const navigate = useNavigate();
  const {t, pick} = useLocalization();
  const {
    authUser,
    customerProfile,
    allServices,
    basket,
    removeFromBasket,
    pendingApplicationDraft,
    placePaidOrder,
  } = usePreviewState();

  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId | null>(null);
  const [stage, setStage] = useState<'gateway' | 'verifying' | 'success'>('gateway');
  const [completedOrder, setCompletedOrder] = useState<MockParentOrder | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const resolveLiveService = (fallback: (typeof basket)[number]) => {
    const live = allServices.find((s) => s.id === fallback.id);
    if (!live) return fallback;
    return {
      ...fallback,
      title: live.title,
      placeholderAssistanceFeeInr: live.placeholderAssistanceFeeInr,
      teamEtaLabel: live.teamEtaLabel,
      requiredDocuments: live.requiredDocuments,
    };
  };

  // Determine checkout items: prioritize the active application draft if present; otherwise use basket
  // Always resolve the latest Firestore fee (falling back cleanly to draft/basket while loading)
  const isFromApplication = Boolean(pendingApplicationDraft);
  const liveDraft = pendingApplicationDraft
    ? {
        ...pendingApplicationDraft,
        service: resolveLiveService(pendingApplicationDraft.service),
      }
    : null;
  const checkoutItems = liveDraft ? [liveDraft.service] : basket.map(resolveLiveService);
  const totalAmount = checkoutItems.reduce((sum, s) => sum + s.placeholderAssistanceFeeInr, 0);

  const primaryServiceName = liveDraft
    ? pick(liveDraft.service.title)
    : checkoutItems.length === 1
      ? pick(checkoutItems[0].title)
      : `${checkoutItems.length} ${t.checkout.servicesSelectedSuffix}`;

  const resolvedCustomerName =
    customerProfile?.fullName?.trim() || authUser?.displayName?.trim() || '';
  const resolvedCustomerEmail =
    (customerProfile?.email && !isSyntheticMobileEmail(customerProfile.email)
      ? customerProfile.email.trim()
      : '') ||
    (authUser?.email && !isSyntheticMobileEmail(authUser.email) ? authUser.email.trim() : '');
  const resolvedApplicantMobile =
    pendingApplicationDraft?.applicantMobile?.trim() ||
    customerProfile?.mobile?.trim() ||
    '+91 98XXXXXX10';
  const prefillContact = sanitizeContactForRazorpay(
    pendingApplicationDraft?.applicantMobile || customerProfile?.mobile || ''
  );

  const showErrorToast = (message: string) => {
    setPaymentError(message);
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 5500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, [stage]);

  const handlePayWithRazorpay = async (preferredMethod?: PaymentMethodId | null) => {
    if (isCreatingOrder) return;
    const methodToUse = preferredMethod ?? selectedMethod ?? undefined;
    setPaymentError(null);
    setToastMessage(null);

    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      showErrorToast(t.checkout.errInvalidAmount);
      return;
    }

    if (typeof window.Razorpay !== 'function') {
      showErrorToast(t.checkout.errSdkLoad);
      return;
    }

    setIsCreatingOrder(true);

    try {
      const receipt = `bc_${Date.now()}`;
      const createRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          amount: totalAmount,
          receipt,
          notes: {
            service: primaryServiceName.slice(0, 120),
            mobile: prefillContact || resolvedApplicantMobile,
            customerName: resolvedCustomerName || 'Bharat Center Customer',
          },
        }),
      });

      const contentType = createRes.headers.get('content-type') || '';
      const createData = contentType.includes('application/json')
        ? ((await createRes.json()) as {
            orderId?: string;
            amount?: number;
            currency?: string;
            keyId?: string;
            error?: string;
          })
        : null;

      if (
        !createRes.ok ||
        !createData?.orderId ||
        !createData?.keyId ||
        !createData?.amount
      ) {
        const message = createData?.error || t.checkout.errUnavailable;
        showErrorToast(message);
        setIsCreatingOrder(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amount,
        currency: createData.currency || 'INR',
        name: 'Bharat Center',
        description: primaryServiceName,
        image: '/logo.png',
        order_id: createData.orderId,
        prefill: {
          name: resolvedCustomerName,
          email: resolvedCustomerEmail,
          contact: prefillContact,
          ...(methodToUse ? {method: methodToUse} : {}),
        },
        notes: {
          service: primaryServiceName.slice(0, 120),
        },
        theme: {
          color: '#1662D4',
        },
        modal: {
          escape: true,
          confirm_close: true,
          ondismiss: () => {
            setIsCreatingOrder(false);
            showErrorToast(t.checkout.errCancelled);
          },
        },
        handler: async (response) => {
          setIsCreatingOrder(false);
          setStage('verifying');

          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = (await verifyRes.json().catch(() => ({}))) as {
              verified?: boolean;
              error?: string;
            };

            if (!verifyRes.ok || !verifyData.verified) {
              setStage('gateway');
              showErrorToast(verifyData.error || t.checkout.errVerifyFailed);
              return;
            }

            const created = placePaidOrder({
              draft: liveDraft,
              applicantMobile: resolvedApplicantMobile,
              customerName: resolvedCustomerName || undefined,
              customerEmail: resolvedCustomerEmail || undefined,
              paymentModeLabel: 'Razorpay Online',
              paymentProviderShort: 'RZP',
              paymentStatus: 'Paid',
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
            });

            setCompletedOrder(created);
            setStage('success');
          } catch {
            setStage('gateway');
            showErrorToast(t.checkout.errVerifyNetwork);
          }
        },
      });

      rzp.on('payment.failed', (failureResponse) => {
        setIsCreatingOrder(false);
        setStage('gateway');
        const desc = failureResponse?.error?.description || t.checkout.errPaymentFailed;
        showErrorToast(desc);
      });

      setIsCreatingOrder(false);
      rzp.open();
    } catch {
      setIsCreatingOrder(false);
      showErrorToast(t.checkout.errStartFailed);
    }
  };

  // Stage 2: Verifying Payment Signature
  if (stage === 'verifying') {
    return (
      <div className="mx-auto max-w-lg py-10 sm:py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center shadow-sm space-y-5">
          <div className="relative mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-blue-50 text-[#1662D4]">
            <Loader2 className="h-9 w-9 animate-spin" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-extrabold tracking-tight text-[#0D2554]">
              {t.checkout.verifyingTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              {t.checkout.verifyingConfirm}{' '}
              <strong className="font-mono text-[#0D2554]">₹{totalAmount}</strong>{' '}
              {t.checkout.verifyingVia} <strong className="text-[#0D2554]">Razorpay</strong>
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-[11px] font-medium text-slate-600">
            <Lock className="h-3.5 w-3.5 text-[#1662D4]" aria-hidden="true" />
            <span>{t.checkout.encryptedNote}</span>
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
                {t.checkout.successTitle}
              </h1>
              <p className="mx-auto max-w-md text-xs sm:text-[13.5px] leading-relaxed font-medium text-slate-700">
                {t.checkout.successThanks}
              </p>
            </div>
          </div>

          {/* Receipt Summary Box */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-[#1662D4]" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  {t.checkout.paymentReceipt}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.orders.paidLabel}</span>
              </span>
            </div>

            <dl className="space-y-2 text-xs sm:text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">{t.checkout.orderId}</dt>
                <dd className="font-mono font-extrabold text-[#1662D4]">{completedOrder.id}</dd>
              </div>
              {completedOrder.razorpayPaymentId && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">{t.checkout.paymentId}</dt>
                  <dd className="font-mono text-[12px] font-semibold text-slate-800 break-all text-right">
                    {completedOrder.razorpayPaymentId}
                  </dd>
                </div>
              )}
              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-500 shrink-0">{t.checkout.serviceName}</dt>
                <dd className="font-semibold text-[#0D2554] text-right">{receiptServiceName}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">{t.checkout.amountPaid}</dt>
                <dd className="font-mono font-extrabold text-[#0D2554] tabular-nums">
                  ₹{completedOrder.totalSnapshotInr}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">{t.checkout.paymentMode}</dt>
                <dd className="font-semibold text-slate-800 text-right">
                  {completedOrder.paymentProvider}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">{t.checkout.statusLabel}</dt>
                <dd className="font-semibold text-emerald-700">{t.orders.paidLabel}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">{t.checkout.dateTime}</dt>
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
              <span>{t.checkout.trackInMyOrders}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-[#0D2554] hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.checkout.backToHome}</span>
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
            <h1 className="text-lg font-bold text-[#0D2554]">{t.checkout.emptyTitle}</h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              {t.checkout.emptySubtitle}
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1662D4] px-5 text-sm font-semibold text-white hover:bg-[#124FAD] transition-colors"
          >
            <span>{t.checkout.browseServices}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  // Stage 1: Clean Razorpay Checkout Launch Page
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
          <span>{t.checkout.back}</span>
        </button>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.checkout.securePayment}</span>
        </span>
      </div>

      {/* 1. Top Compact Order Bar */}
      <section
        aria-label={t.checkout.orderSummary}
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {t.checkout.orderSummary}
            </p>
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0D2554] leading-snug">
              {primaryServiceName}
            </h1>
            <p className="text-xs text-slate-600">
              {t.checkout.applicantMobile}{' '}
              <strong className="font-mono font-semibold text-[#0D2554]">
                {resolvedApplicantMobile}
              </strong>
            </p>
          </div>

          <div className="text-right shrink-0 pl-2 border-l border-slate-100">
            <p className="text-[11px] font-medium text-slate-500">{t.checkout.totalPayable}</p>
            <p className="mt-0.5 font-mono text-2xl sm:text-[26px] font-extrabold text-[#1662D4] tabular-nums leading-none">
              ₹{totalAmount}
            </p>
          </div>
        </div>

        {/* Uploaded Documents Preserved Summary */}
        {pendingApplicationDraft && pendingApplicationDraft.uploadedDocuments.length > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-3 py-2 text-[11.5px] font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>
              {pendingApplicationDraft.uploadedDocuments.length}{' '}
              {pendingApplicationDraft.uploadedDocuments.length === 1
                ? t.checkout.docsAttachedOne
                : t.checkout.docsAttachedMany}
            </span>
          </div>
        )}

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
                    aria-label={`${t.apply.removeLabel} ${pick(item.title)}`}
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

      {/* 2. Razorpay Supported Payment Methods Summary Card */}
      <section
        aria-label={t.checkout.payWithRazorpay}
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#0D2554]">{t.checkout.payWithRazorpay}</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {t.checkout.razorpaySubtitle}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#1662D4] border border-blue-200/70">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            <span>{t.checkout.verified}</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(
            [
              {id: 'upi', label: t.checkout.upiQr, Icon: Smartphone},
              {id: 'card', label: t.checkout.cards, Icon: CreditCard},
              {id: 'netbanking', label: t.checkout.netbanking, Icon: Landmark},
              {id: 'wallet', label: t.checkout.wallets, Icon: Wallet},
            ] as const
          ).map(({id, label, Icon}) => {
            const isSelected = selectedMethod === id;
            return (
              <button
                key={id}
                type="button"
                disabled={isCreatingOrder}
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedMethod(id);
                  void handlePayWithRazorpay(id);
                }}
                className={`relative flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2.5 py-3 text-center transition-all cursor-pointer active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed ${
                  isSelected
                    ? 'border-[#1662D4] bg-blue-50/90 ring-2 ring-[#1662D4]/25 shadow-sm'
                    : 'border-slate-200 bg-slate-50/70 hover:border-[#1662D4]/60 hover:bg-blue-50/50'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 ${isSelected ? 'text-[#124FAD]' : 'text-[#1662D4]'}`}
                  aria-hidden="true"
                />
                <span
                  className={`text-[11px] font-semibold ${
                    isSelected ? 'text-[#124FAD]' : 'text-[#0D2554]'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {(resolvedCustomerName || resolvedCustomerEmail || prefillContact) && (
          <div className="rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-[11.5px] text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
            {resolvedCustomerName && (
              <span>
                {t.checkout.labelName}{' '}
                <strong className="text-[#0D2554]">{resolvedCustomerName}</strong>
              </span>
            )}
            {resolvedCustomerEmail && (
              <span>
                {t.checkout.labelEmail}{' '}
                <strong className="text-[#0D2554]">{resolvedCustomerEmail}</strong>
              </span>
            )}
            {prefillContact && (
              <span>
                {t.checkout.labelPhone}{' '}
                <strong className="font-mono text-[#0D2554]">{prefillContact}</strong>
              </span>
            )}
          </div>
        )}
      </section>

      {/* Inline Payment Error */}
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
        disabled={isCreatingOrder}
        onClick={() => void handlePayWithRazorpay()}
        className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#1662D4] px-5 text-[15px] font-bold text-white shadow-md shadow-blue-600/25 hover:bg-[#124FAD] disabled:opacity-65 active:scale-[0.99] transition-all cursor-pointer"
      >
        {isCreatingOrder ? (
          <>
            <Loader2 className="h-4.5 w-4.5 shrink-0 animate-spin" aria-hidden="true" />
            <span>{t.checkout.openingCheckout}</span>
          </>
        ) : (
          <>
            <ShieldCheck className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <span>
              {t.checkout.payPrefix} ₹{totalAmount} {t.checkout.paySuffix}
            </span>
          </>
        )}
      </button>

      {/* Floating Error Toast */}
      {toastMessage && (
        <div
          role="alert"
          className="fixed bottom-24 md:bottom-6 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-2.5 rounded-xl border border-red-200 bg-[#0F172A] px-4 py-3 text-xs font-medium text-white shadow-xl"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
          <span className="flex-1 leading-relaxed">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss payment message"
            className="shrink-0 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
