import React, {useState} from 'react';
import {Info, Lock, Search, Shield} from 'lucide-react';
import {MOCK_SERVICE_CATEGORIES} from '../data/mockCatalogue';
import {MOCK_PARENT_ORDERS} from '../data/mockPreviewData';
import {useLocalization} from '../i18n/LocalizationContext';
import {AdminLayout} from '../components/LayoutShells';
import {StatusLabel} from '../components/StatusLabel';
import {AdminAnalyticsSection} from '../components/AdminAnalyticsSection';

export const AdminDashboardPage: React.FC = () => {
  const {t, pick} = useLocalization();
  const [section, setSection] = useState('overview');
  const [search, setSearch] = useState('');

  const allChildren = MOCK_PARENT_ORDERS.flatMap((parent) =>
    parent.children.map((child) => ({
      ...child,
      customerName: parent.customerName,
      customerState: parent.customerState,
      customerDistrict: parent.customerDistrict,
      createdAt: parent.createdAt,
    }))
  );

  const unassignedChildren = allChildren.filter((c) => c.adminHandler === 'unassigned');
  const attentionCount = allChildren.filter((c) => c.status === 'Need Information').length;
  const completedCount = allChildren.filter((c) => c.status === 'Completed').length;
  const totalMockVolume = MOCK_PARENT_ORDERS.reduce((sum, p) => sum + p.totalSnapshotInr, 0);

  const filteredOrders = allChildren.filter((item) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      item.id.toLowerCase().includes(q) ||
      item.parentOrderId.toLowerCase().includes(q) ||
      item.customerState.toLowerCase().includes(q) ||
      item.customerDistrict.toLowerCase().includes(q) ||
      item.serviceTitle.en.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout activeSection={section} onSelectSection={setSection}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">{t.admin.title}</h1>
            <p className="mt-1 text-sm text-slate-600">{t.admin.subtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
            <Shield className="h-4 w-4" aria-hidden="true" />
            <span>{t.admin.scopeBadge}</span>
          </span>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
          <span>
            <strong>Milestone 1 UI Shell Preview:</strong> Displaying sample nationwide mock orders only. Server-enforced Owner/Admin authentication, real Firestore counts, audited document access, and step-up OTP verification connect in Milestone 7.
          </span>
        </div>

        {section === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <div className="fintech-card rounded-2xl p-4">
                <p className="text-xs text-slate-500">Parent Orders (Mock)</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#0F172A] tabular-nums">
                  {MOCK_PARENT_ORDERS.length}
                </p>
              </div>
              <div className="fintech-card rounded-2xl p-4">
                <p className="text-xs text-slate-500">Child Orders</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#2563EB] tabular-nums">
                  {allChildren.length}
                </p>
              </div>
              <div className="fintech-card rounded-2xl p-4">
                <p className="text-xs text-slate-500">Unassigned Queue</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#D97706] tabular-nums">
                  {unassignedChildren.length}
                </p>
              </div>
              <div className="fintech-card rounded-2xl p-4">
                <p className="text-xs text-slate-500">Need Information</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#D97706] tabular-nums">
                  {attentionCount}
                </p>
              </div>
              <div className="fintech-card rounded-2xl p-4">
                <p className="text-xs text-slate-500">Completed / Mock Vol.</p>
                <p className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums">
                  {completedCount} · ₹{totalMockVolume}
                </p>
              </div>
            </div>

            <div className="fintech-card rounded-2xl overflow-x-auto">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0F172A]">Nationwide Order Snapshot</h2>
                <button
                  type="button"
                  onClick={() => setSection('orders')}
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  Open full workbench →
                </button>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Child / Parent</th>
                    <th className="px-5 py-3 font-semibold">Service</th>
                    <th className="px-5 py-3 font-semibold">State / District</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold text-right">Fee Snapshot</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allChildren.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-mono font-semibold text-[#0F172A] whitespace-nowrap">
                        {item.id} <span className="text-slate-400 font-normal">/ {item.parentOrderId}</span>
                      </td>
                      <td className="px-5 py-3 text-slate-800">{pick(item.serviceTitle)}</td>
                      <td className="px-5 py-3 text-slate-600 whitespace-nowrap">
                        {item.customerState} · {item.customerDistrict}
                      </td>
                      <td className="px-5 py-3">
                        <StatusLabel status={item.status} />
                      </td>
                      <td className="px-5 py-3 text-right font-mono font-semibold text-[#0F172A] tabular-nums">
                        ₹{item.feeSnapshotInr}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <AdminAnalyticsSection />
          </div>
        )}

        {section === 'orders' && (
          <div className="space-y-4">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Order ID, service, state, or district..."
                className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="space-y-3">
              {filteredOrders.map((item) => (
                <div key={item.id} className="fintech-card rounded-2xl p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#2563EB]">{item.id}</span>
                      <span className="text-slate-400">({item.parentOrderId})</span>
                      <span className="font-semibold text-[#0F172A]">{pick(item.serviceTitle)}</span>
                    </div>
                    <StatusLabel status={item.status} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {item.customerName} · {item.customerDistrict}, {item.customerState} · Handler:{' '}
                    <strong className="text-[#0F172A]">{item.adminHandler}</strong>
                  </p>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                    <strong className="text-[#0F172A]">Internal Admin Note (Hidden from Customer):</strong>{' '}
                    {item.adminInternalNote}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'unassigned' && (
          <div className="fintech-card rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Unassigned Orders Queue</h2>
              <p className="mt-1 text-xs text-slate-600">
                Orders without an internal handler remain visible here internally without exposing staffing availability to customers.
              </p>
            </div>
            {unassignedChildren.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#2563EB]">
                    {item.id} · {pick(item.serviceTitle)}
                  </span>
                  <span className="text-xs font-semibold text-[#D97706]">Internal: Unassigned</span>
                </div>
                <p className="text-xs text-slate-600">
                  Customer sees: <strong>{item.status}</strong> · {item.customerDistrict}, {item.customerState}
                </p>
                <p className="text-xs text-slate-500">{item.adminInternalNote}</p>
              </div>
            ))}
          </div>
        )}

        {section === 'services' && (
          <div className="fintech-card rounded-2xl overflow-x-auto">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="text-sm font-bold text-[#0F172A]">
                Configurable MVP Service Catalogue (5 Categories)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Live backend editing of fees, forms, checklists, and active toggles connects in Milestone 3 & 7.
              </p>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Sub-Service</th>
                  <th className="px-5 py-3 font-semibold">Team ETA</th>
                  <th className="px-5 py-3 font-semibold text-right">Placeholder Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MOCK_SERVICE_CATEGORIES.flatMap((cat) =>
                  cat.subServices.map((srv) => (
                    <tr key={srv.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-mono font-semibold text-[#2563EB]">{cat.code}</td>
                      <td className="px-5 py-3 text-[#0F172A]">{pick(srv.title)}</td>
                      <td className="px-5 py-3 text-slate-600">{pick(srv.teamEtaLabel)}</td>
                      <td className="px-5 py-3 text-right font-mono font-semibold text-[#0F172A] tabular-nums">
                        ₹{srv.placeholderAssistanceFeeInr}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {section === 'customers' && (
          <div className="fintech-card rounded-2xl p-6 space-y-3 text-xs text-slate-600">
            <h2 className="text-base font-bold text-[#0F172A]">Customer Database (Audited Access)</h2>
            <p>
              In Milestone 7, every owner view of customer documents or final deliverables records an immutable entry in <code className="font-mono">auditLogs</code> without logging raw document bytes or OTPs.
            </p>
          </div>
        )}

        {section === 'audit' && (
          <div className="fintech-card rounded-2xl p-6 space-y-3 text-xs text-slate-600">
            <h2 className="text-base font-bold text-[#0F172A]">Settings & Audit Trail</h2>
            <div className="flex items-start gap-2 rounded-xl border border-blue-200/70 bg-blue-50/60 p-3.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
              <span>
                Critical owner actions (changing owner mobile/password, exporting data, editing critical operational settings) will enforce step-up OTP verification in Milestone 7.
              </span>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
