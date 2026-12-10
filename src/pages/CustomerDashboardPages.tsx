import React, {useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Download,
  FileText,
  Info,
  PhoneCall,
  Receipt,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {MOCK_PARENT_ORDERS, type MockChildServiceOrder} from '../data/mockPreviewData';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';
import {FiveStepHorizontalTracker} from '../components/FiveStepHorizontalTracker';
import {StatusLabel} from '../components/StatusLabel';
import {ServicePillGrid} from '../components/ServicePillGrid';

export const CustomerDashboardHome: React.FC = () => {
  const {t, pick} = useLocalization();
  const {basket, unreadCount} = usePreviewState();

  const allChildren = MOCK_PARENT_ORDERS.flatMap((o) => o.children);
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
            Sample Customer: Aarav Sharma · Lucknow, Uttar Pradesh
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A]">
            {t.nav.dashboard}
          </h1>
        </div>
        <Link
          to="/services"
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 transition-all whitespace-nowrap"
        >
          <span>Request New Service</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="fintech-card rounded-2xl p-4">
          <p className="text-xs text-slate-500">Active Child Services</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#0F172A] tabular-nums">{activeCount}</p>
        </div>
        <div className="fintech-card rounded-2xl p-4">
          <p className="text-xs text-slate-500">Completed Outputs</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">{completedCount}</p>
        </div>
        <div className="fintech-card rounded-2xl p-4">
          <p className="text-xs text-slate-500">Unread Alerts</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#2563EB] tabular-nums">{unreadCount}</p>
        </div>
        <div className="fintech-card rounded-2xl p-4">
          <p className="text-xs text-slate-500">Order Basket Preview</p>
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
      <div className="fintech-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Recent Combined Order · <span className="font-mono text-[#2563EB]">ORD-1001</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              3 independent services tracked separately under one checkout
            </p>
          </div>
          <Link to="/orders" className="text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap">
            View all orders →
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {MOCK_PARENT_ORDERS[0].children.map((child) => (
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
                    Details →
                  </Link>
                </div>
              </div>
              <FiveStepHorizontalTracker tracker={child.tracker} status={child.status} compact />
            </div>
          ))}
        </div>
      </div>

      {/* Quick Browse Services — Compact Google Pay–Style Pill Grid with Search & Category Filters */}
      <div className="fintech-card rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#0F172A]">Quick Start a Service</h2>
          <Link
            to="/services"
            className="text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap"
          >
            All services →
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
    return ['Draft', 'Payment Pending', 'Need Information'].includes(child.status);
  }
  if (tab === 'processing') {
    return ['Submitted', 'Under Review', 'Processing', 'External Processing'].includes(child.status);
  }
  if (tab === 'completed') return child.status === 'Completed';
  return ['Rejected / Unable to Process', 'Cancelled'].includes(child.status);
}

export const OrdersListPage: React.FC = () => {
  const {t, pick} = useLocalization();
  const [tab, setTab] = useState<OrderFilterTab>('all');

  const tabs: Array<{id: OrderFilterTab; label: string}> = [
    {id: 'all', label: t.orders.tabAll},
    {id: 'pending', label: t.orders.tabPending},
    {id: 'processing', label: t.orders.tabProcessing},
    {id: 'completed', label: t.orders.tabCompleted},
    {id: 'rejected', label: t.orders.tabRejected},
  ];

  const filteredParents = MOCK_PARENT_ORDERS.map((parent) => ({
    ...parent,
    children: parent.children.filter((child) => matchesOrderTab(child, tab)),
  })).filter((parent) => parent.children.length > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">{t.orders.pageTitle}</h1>
        <p className="mt-1 text-sm text-slate-600">{t.orders.pageSubtitle}</p>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="flex overflow-x-auto gap-1 rounded-xl bg-slate-200/70 p-1">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'bg-white text-[#2563EB] shadow-xs'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filteredParents.length === 0 ? (
        <div className="fintech-card rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-600">{t.orders.emptyFiltered}</p>
          <button
            type="button"
            onClick={() => setTab('all')}
            className="inline-flex min-h-[40px] items-center rounded-xl bg-gradient-to-r from-[#0F172A] to-[#2563EB] px-4 text-xs font-semibold text-white"
          >
            {t.orders.resetFilter}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredParents.map((parent) => (
            <div key={parent.id} className="fintech-card rounded-2xl overflow-hidden">
              {/* Parent Order Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-slate-50/80 px-5 py-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  <span className="font-mono text-sm font-bold text-[#2563EB]">{parent.id}</span>
                  <span className="text-slate-500">{parent.createdAt}</span>
                  <span className="text-slate-400">·</span>
                  <span className="font-semibold text-emerald-700">{parent.paymentStatus}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
                    ₹{parent.totalSnapshotInr}
                  </span>
                  <Link
                    to={`/orders/${parent.id}`}
                    className="text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap"
                  >
                    {t.orders.viewParentDetail} →
                  </Link>
                </div>
              </div>

              {/* Child Service Rows */}
              <div className="divide-y divide-slate-100 px-5">
                {parent.children.map((child) => (
                  <div
                    key={child.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#2563EB]">{child.id}</span>
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {pick(child.serviceTitle)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{pick(child.etaText)}</p>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <StatusLabel status={child.status} />
                      <Link
                        to={`/orders/${parent.id}/service/${child.id}`}
                        className="inline-flex min-h-[38px] items-center rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#0F172A] hover:border-blue-300 hover:bg-blue-50/50 hover:text-[#2563EB] transition-colors whitespace-nowrap"
                      >
                        {t.orders.viewChildTracker}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ParentOrderDetailPage: React.FC = () => {
  const {parentOrderId} = useParams();
  const {t, pick} = useLocalization();
  const parent = MOCK_PARENT_ORDERS.find((o) => o.id === parentOrderId);

  if (!parent) {
    return (
      <div className="fintech-card rounded-2xl p-8 text-center">
        <p className="text-base font-semibold text-[#0F172A]">Order not found in Milestone 1 preview</p>
        <Link to="/orders" className="mt-4 inline-block text-sm font-semibold text-[#2563EB] hover:underline">
          ← Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/orders" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#2563EB] transition-colors">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to {t.orders.pageTitle}</span>
      </Link>

      <div className="fintech-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">{t.orders.parentOrder}</p>
            <h1 className="font-mono text-2xl font-bold text-[#0F172A]">{parent.id}</h1>
            <p className="mt-1 text-xs text-slate-500">
              Placed on {parent.createdAt} · {parent.customerDistrict}, {parent.customerState}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-500">{t.orders.totalSnapshot}</p>
            <p className="font-mono text-2xl font-bold text-[#2563EB] tabular-nums">
              ₹{parent.totalSnapshotInr}
            </p>
            <p className="text-xs font-semibold text-emerald-700 mt-0.5">{parent.paymentStatus}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            <span>
              Receipt Ref: <strong className="font-mono text-[#0F172A]">{parent.receiptRef}</strong> ·
              PhonePe Ref: <strong className="font-mono text-[#0F172A]">{parent.paymentReference}</strong>
            </span>
          </div>
          <span className="text-slate-500">Immutable fee snapshot · Mock Preview</span>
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
                  className="inline-flex min-h-[38px] items-center rounded-xl bg-[#0F172A] px-3.5 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap"
                >
                  Open Tracker →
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
  const [downloadNotice, setDownloadNotice] = useState(false);

  const parent = MOCK_PARENT_ORDERS.find((o) => o.id === parentOrderId);
  const child = parent?.children.find((c) => c.id === childOrderId);

  if (!parent || !child) {
    return (
      <div className="fintech-card rounded-2xl p-8 text-center">
        <p className="text-base font-semibold text-[#0F172A]">Child service order not found</p>
        <Link to="/orders" className="mt-4 inline-block text-sm font-semibold text-[#2563EB] hover:underline">
          ← Back to My Orders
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
            Back to Parent Order <strong className="font-mono">{parent.id}</strong>
          </span>
        </Link>
        <span className="font-mono">Fee Snapshot: ₹{child.feeSnapshotInr}</span>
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
              Upload Requested Document (Vault Preview) →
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
              <span>{t.orders.secureDownloadPreview}</span>
            </button>
          </div>
          {downloadNotice && (
            <p className="text-xs text-emerald-900 border-t border-emerald-200 pt-2.5">
              Milestone 1 UI Preview: Real short-lived authorized downloads from private storage connect in Milestone 4 & 6. No public URLs are used.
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

        <div className="lg:col-span-5 fintech-card rounded-2xl p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-bold text-[#0F172A]">{t.orders.relevantDocs}</h2>
          <ul className="divide-y divide-slate-100">
            {child.linkedDocLabels.map((docName) => (
              <li key={docName} className="py-2.5 flex items-center gap-2.5 text-xs text-slate-700">
                <FileText className="h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                <span className="font-mono truncate">{docName}</span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            Internal team notes are strictly private to Owner/Admin and never appear in customer records.
          </p>
        </div>
      </div>
    </div>
  );
};

export const CheckoutPreviewPage: React.FC = () => {
  const {t, pick} = useLocalization();
  const {basket, removeFromBasket} = usePreviewState();
  const [callWindow, setCallWindow] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [checkoutNotice, setCheckoutNotice] = useState(false);

  const totalAssistanceFee = basket.reduce((sum, s) => sum + s.placeholderAssistanceFeeInr, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Combined Multi-Service Checkout (UI Preview)
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          One parent order and independent child service orders are created only after server-verified PhonePe payment.
        </p>
      </div>

      {basket.length === 0 ? (
        <div className="fintech-card rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-600">
            Your combined order basket is empty. Add one or more services from the Services Catalogue to preview combined checkout.
          </p>
          <Link
            to="/services"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 transition-all"
          >
            Browse 5 MVP Services
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-5">
            {/* Selected Services */}
            <div className="fintech-card rounded-2xl p-5 space-y-3">
              <h2 className="text-base font-bold text-[#0F172A]">
                Selected Services ({basket.length})
              </h2>
              <ul className="divide-y divide-slate-100">
                {basket.map((item) => (
                  <li key={item.id} className="py-3 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">{pick(item.title)}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{pick(item.officialChargesNote)}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-sm font-bold text-[#2563EB] tabular-nums">
                        ₹{item.placeholderAssistanceFeeInr}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromBasket(item.id)}
                        aria-label={`Remove ${pick(item.title)}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-red-700 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Section 11: Optional OTP Availability / Preferred Contact Step */}
            <div className="fintech-card rounded-2xl p-5 space-y-4">
              <div className="flex items-start gap-2.5">
                <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-bold text-[#0F172A]">
                    Optional Call / Portal OTP Availability Preference
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {t.services.otpCallNoticeBody} All fields below are optional and never block checkout.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Registered Mobile (Read-Only Sample)
                  </label>
                  <input
                    type="text"
                    readOnly
                    value="+91 98XXXXXX10"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-600"
                  />
                </div>
                <div>
                  <label htmlFor="call-window" className="block text-xs font-medium text-slate-700 mb-1">
                    Preferred Call Window (Optional)
                  </label>
                  <select
                    id="call-window"
                    value={callWindow}
                    onChange={(e) => setCallWindow(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="">Anytime (10 AM – 7 PM)</option>
                    <option value="morning">Morning (10 AM – 1 PM)</option>
                    <option value="afternoon">Afternoon (1 PM – 5 PM)</option>
                    <option value="evening">Evening (5 PM – 8 PM)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="alt-phone" className="block text-xs font-medium text-slate-700 mb-1">
                    Alternate Contact Number (Optional)
                  </label>
                  <input
                    id="alt-phone"
                    type="tel"
                    maxLength={10}
                    value={altPhone}
                    onChange={(e) => setAltPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="Optional 10-digit number"
                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 fintech-card rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F172A]">Checkout Summary</h2>
            <div className="space-y-2 border-b border-slate-100 pb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Assistance Fees (Placeholder)</span>
                <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                  ₹{totalAssistanceFee}
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Official / Third-Party Portal Charges</span>
                <span>Shown separately per service</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCheckoutNotice(true)}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 transition-all"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Proceed with PhonePe (UI Preview Only)</span>
            </button>

            {checkoutNotice && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                <span>
                  No payment was initiated or faked. Server-side PhonePe payment creation, immutable checkout snapshots, and webhook verification connect in Milestone 5.
                </span>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
