import React, {useEffect, useRef, useState} from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  CreditCard,
  Download,
  Eye,
  FileText,
  Filter,
  Headphones,
  Info,
  LogOut,
  MapPin,
  Megaphone,
  Pencil,
  Phone,
  PhoneCall,
  Plus,
  RefreshCw,
  Search,
  Shield,
  SlidersHorizontal,
  Trash2,
  User,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {type SubServiceOption} from '../data/mockCatalogue';
import type {OrderStatus, UploadedOrderDocument} from '../data/mockPreviewData';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';
import {AdminLayout} from '../components/LayoutShells';
import {StatusLabel} from '../components/StatusLabel';
import {AdminAnalyticsSection} from '../components/AdminAnalyticsSection';
import {AdminAuthGate} from '../components/AdminAuthGate';
import {DeleteServiceDialog, ServiceEditorModal} from '../components/AdminServiceModals';

type TimeFilterOption = 'all' | '1h' | 'today' | '1w' | '1m' | 'custom';

const TIME_FILTER_OPTIONS: Array<{id: TimeFilterOption; label: string; shortLabel: string}> = [
  {id: 'all', label: 'All Orders (All Time)', shortLabel: 'All Time'},
  {id: '1h', label: 'Last 1 Hour', shortLabel: 'Last 1 Hour'},
  {id: 'today', label: 'Today', shortLabel: 'Today'},
  {id: '1w', label: 'Last 1 Week', shortLabel: 'Last 1 Week'},
  {id: '1m', label: 'Last 1 Month', shortLabel: 'Last 1 Month'},
  {id: 'custom', label: 'Custom Date', shortLabel: 'Custom Date'},
];

const INDIAN_STATE_ABBR: Record<string, string> = {
  'andhra pradesh': 'AP',
  'arunachal pradesh': 'AR',
  assam: 'AS',
  bihar: 'BR',
  chhattisgarh: 'CG',
  delhi: 'DL',
  'nct of delhi': 'DL',
  goa: 'GA',
  gujarat: 'GJ',
  haryana: 'HR',
  'himachal pradesh': 'HP',
  'jammu and kashmir': 'JK',
  jharkhand: 'JH',
  karnataka: 'KA',
  kerala: 'KL',
  ladakh: 'LA',
  'madhya pradesh': 'MP',
  maharashtra: 'MH',
  manipur: 'MN',
  meghalaya: 'ML',
  mizoram: 'MZ',
  nagaland: 'NL',
  odisha: 'OD',
  punjab: 'PB',
  rajasthan: 'RJ',
  sikkim: 'SK',
  'tamil nadu': 'TN',
  telangana: 'TS',
  tripura: 'TR',
  'uttar pradesh': 'UP',
  uttarakhand: 'UK',
  'west bengal': 'WB',
  chandigarh: 'CH',
  puducherry: 'PY',
};

function formatCompactLocation(district?: string, state?: string): string {
  const cleanDistrict = (district ?? '').trim();
  const cleanState = (state ?? '').trim();
  const abbr = cleanState
    ? INDIAN_STATE_ABBR[cleanState.toLowerCase()] ?? cleanState
    : '';
  if (cleanDistrict && abbr) return `${cleanDistrict}, ${abbr}`;
  return cleanDistrict || abbr || '—';
}

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

function parseOrderCreatedAt(createdAt: string): Date | null {
  const match = createdAt
    .trim()
    .match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})(?:,\s*(\d{1,2}):(\d{2})\s*(AM|PM))?$/i);
  if (match) {
    const day = parseInt(match[1], 10);
    const monthIdx = MONTH_INDEX[match[2].toLowerCase()];
    const year = parseInt(match[3], 10);
    if (monthIdx !== undefined) {
      let hours = match[4] ? parseInt(match[4], 10) : 0;
      const minutes = match[5] ? parseInt(match[5], 10) : 0;
      const meridiem = match[6]?.toUpperCase();
      if (meridiem === 'PM' && hours < 12) hours += 12;
      if (meridiem === 'AM' && hours === 12) hours = 0;
      return new Date(year, monthIdx, day, hours, minutes, 0, 0);
    }
  }
  const fallback = new Date(createdAt);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

function toLocalDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function matchesTimeFilter(
  createdAt: string,
  filter: TimeFilterOption,
  customDate: string
): boolean {
  if (filter === 'all') return true;
  const orderDate = parseOrderCreatedAt(createdAt);
  if (!orderDate) return false;

  const now = new Date();
  const diffMs = now.getTime() - orderDate.getTime();

  if (filter === '1h') {
    return diffMs >= -60_000 && diffMs <= 60 * 60 * 1000;
  }
  if (filter === 'today') {
    return (
      orderDate.getFullYear() === now.getFullYear() &&
      orderDate.getMonth() === now.getMonth() &&
      orderDate.getDate() === now.getDate()
    );
  }
  if (filter === '1w') {
    return diffMs >= -60_000 && diffMs <= 7 * 24 * 60 * 60 * 1000;
  }
  if (filter === '1m') {
    return diffMs >= -60_000 && diffMs <= 30 * 24 * 60 * 60 * 1000;
  }
  if (filter === 'custom') {
    if (!customDate) return true;
    return toLocalDateInputValue(orderDate) === customDate;
  }
  return true;
}

function getOrderStatusPillClasses(status: OrderStatus): string {
  if (status === 'Completed') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (['Processing', 'Under Review', 'Submitted', 'External Processing'].includes(status)) {
    return 'bg-blue-50 text-[#1662D4] border-blue-200';
  }
  if (['Pending', 'Need Information', 'Payment Pending', 'Draft'].includes(status)) {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  return 'bg-red-50 text-red-700 border-red-200';
}

const BROADCAST_NOTICE_STORAGE_KEY = 'bharat_center_broadcast_notice_v1';

function loadBroadcastNotice(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(BROADCAST_NOTICE_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

type DownloadableOrderDocument = UploadedOrderDocument & {
  url?: string;
  downloadUrl?: string;
};

interface PreviewDocContext {
  doc: DownloadableOrderDocument;
  orderId: string;
  customerName: string;
}

function getDocumentSourceUrl(doc: DownloadableOrderDocument): string | null {
  const candidate = doc.previewDataUrl || doc.downloadUrl || doc.url;
  return typeof candidate === 'string' && candidate.trim() ? candidate.trim() : null;
}

function isImageDocument(doc: DownloadableOrderDocument): boolean {
  const src = getDocumentSourceUrl(doc);
  if (!src) return false;
  if (src.startsWith('data:image/')) return true;
  if (doc.mimeType?.startsWith('image/')) return true;
  return /\.(png|jpe?g|webp|gif|bmp)$/i.test(doc.fileName);
}

function sanitizeFilenameSegment(raw: string, fallback: string): string {
  const cleaned = raw
    .trim()
    .replace(/^Upload\s+/i, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || fallback;
}

function resolveDocumentExtension(doc: DownloadableOrderDocument, sourceUrl: string): string {
  const nameMatch = doc.fileName.trim().match(/\.([A-Za-z0-9]{2,5})$/);
  if (nameMatch) {
    return `.${nameMatch[1].toLowerCase()}`;
  }

  let mime = (doc.mimeType || '').toLowerCase();
  if (!mime && sourceUrl.startsWith('data:')) {
    const dataMime = sourceUrl.match(/^data:([^;]+);/i);
    if (dataMime) mime = dataMime[1].toLowerCase();
  }

  if (mime === 'application/pdf') return '.pdf';
  if (mime === 'image/png') return '.png';
  if (mime === 'image/webp') return '.webp';
  if (mime === 'image/gif') return '.gif';
  if (mime === 'image/jpeg' || mime === 'image/jpg') return '.jpg';
  return '.jpg';
}

function buildOrderDocumentFilename(
  orderId: string,
  customerName: string,
  doc: DownloadableOrderDocument,
  sourceUrl: string
): string {
  const safeOrder = sanitizeFilenameSegment(orderId, 'ORDER');
  const safeCustomer = sanitizeFilenameSegment(customerName, 'Customer');
  const safeLabel = sanitizeFilenameSegment(doc.slotLabel || doc.fileName, 'Document');
  const ext = resolveDocumentExtension(doc, sourceUrl);
  return `${safeOrder}_${safeCustomer}_${safeLabel}${ext}`;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const commaIdx = dataUrl.indexOf(',');
  const header = commaIdx >= 0 ? dataUrl.slice(0, commaIdx) : '';
  const body = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const mimeMatch = header.match(/data:([^;]+)/i);
  const mimeType = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const isBase64 = /;base64/i.test(header);

  if (isBase64) {
    const binary = window.atob(body);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], {type: mimeType});
  }

  return new Blob([decodeURIComponent(body)], {type: mimeType});
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1500);
}

const ADMIN_QUICK_STATUSES: Array<{value: OrderStatus; label: string}> = [
  {value: 'Pending', label: 'Pending'},
  {value: 'Processing', label: 'Processing'},
  {value: 'Completed', label: 'Completed'},
];

const AdminDashboardContent: React.FC<{onLogout: () => Promise<void>}> = ({onLogout}) => {
  const {t, pick} = useLocalization();
  const {
    orders,
    updateChildOrderStatus,
    supportRequests,
    toggleSupportRequestResolved,
    registeredUsers,
    allServiceCategories,
    saveServiceItem,
    deleteServiceItem,
    firestoreNotice,
    clearFirestoreNotice,
  } = usePreviewState();
  const [section, setSection] = useState('overview');
  const [search, setSearch] = useState('');
  const [timeFilter, setTimeFilter] = useState<TimeFilterOption>('all');
  const [customDate, setCustomDate] = useState<string>(() => toLocalDateInputValue(new Date()));
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [expandedOrderIds, setExpandedOrderIds] = useState<Record<string, boolean>>({});
  const [selectedOverviewOrderId, setSelectedOverviewOrderId] = useState<string | null>(null);
  const [selectedUnassignedOrderId, setSelectedUnassignedOrderId] = useState<string | null>(null);
  const [previewDocContext, setPreviewDocContext] = useState<PreviewDocContext | null>(null);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [broadcastModalOpen, setBroadcastModalOpen] = useState(false);
  const [broadcastNotice, setBroadcastNotice] = useState<string>(() => loadBroadcastNotice());
  const [broadcastDraft, setBroadcastDraft] = useState<string>(() => loadBroadcastNotice());
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [serviceModalMode, setServiceModalMode] = useState<'create' | 'edit'>('create');
  const [editingService, setEditingService] = useState<SubServiceOption | null>(null);
  const [deletingServiceCtx, setDeletingServiceCtx] = useState<{
    service: SubServiceOption;
    categoryCode: string;
  } | null>(null);
  const [adminToast, setAdminToast] = useState<string | null>(null);
  const filterMenuRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showAdminToast = (message: string) => {
    setAdminToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setAdminToast(null);
    }, 3200);
  };

  const downloadSingleDocument = async (
    doc: DownloadableOrderDocument,
    orderId: string,
    customerName: string,
    silent = false
  ): Promise<boolean> => {
    const sourceUrl = getDocumentSourceUrl(doc);
    if (!sourceUrl) {
      if (!silent) {
        showAdminToast(`No downloadable file data is attached for ${doc.fileName}.`);
      }
      return false;
    }

    const cleanFileName = buildOrderDocumentFilename(orderId, customerName, doc, sourceUrl);
    const key = `${orderId}:${doc.id}`;
    if (!silent) setDownloadingKey(key);

    try {
      if (sourceUrl.startsWith('data:')) {
        const blob = dataUrlToBlob(sourceUrl);
        triggerBlobDownload(blob, cleanFileName);
      } else {
        const response = await fetch(sourceUrl);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const blob = await response.blob();
        triggerBlobDownload(blob, cleanFileName);
      }
      if (!silent) {
        showAdminToast(`Downloaded ${cleanFileName}`);
      }
      return true;
    } catch {
      // Graceful fallback if remote storage URL blocks cross-origin fetch (CORS)
      try {
        const fallbackAnchor = document.createElement('a');
        fallbackAnchor.href = sourceUrl;
        fallbackAnchor.download = cleanFileName;
        fallbackAnchor.target = '_blank';
        fallbackAnchor.rel = 'noopener noreferrer';
        document.body.appendChild(fallbackAnchor);
        fallbackAnchor.click();
        document.body.removeChild(fallbackAnchor);
        if (!silent) {
          showAdminToast(`Opened ${cleanFileName} via direct link (CORS fallback).`);
        }
        return true;
      } catch {
        if (!silent) {
          showAdminToast(`Unable to download ${doc.fileName}.`);
        }
        return false;
      }
    } finally {
      if (!silent) setDownloadingKey((prev) => (prev === key ? null : prev));
    }
  };

  const handleDownloadAllDocuments = async (
    docs: DownloadableOrderDocument[],
    orderId: string,
    customerName: string
  ) => {
    const downloadable = docs.filter((d) => Boolean(getDocumentSourceUrl(d)));
    if (downloadable.length === 0) {
      showAdminToast(`No downloadable files attached for ${orderId}.`);
      return;
    }

    const batchKey = `all:${orderId}`;
    setDownloadingKey(batchKey);
    let successCount = 0;
    try {
      for (let i = 0; i < downloadable.length; i++) {
        const ok = await downloadSingleDocument(downloadable[i], orderId, customerName, true);
        if (ok) successCount++;
        if (i < downloadable.length - 1) {
          await new Promise((resolve) => window.setTimeout(resolve, 300));
        }
      }
      showAdminToast(
        successCount > 0
          ? `Downloaded ${successCount} ${successCount === 1 ? 'file' : 'files'} for ${orderId}.`
          : `Unable to download attached files for ${orderId}.`
      );
    } finally {
      setDownloadingKey((prev) => (prev === batchKey ? null : prev));
    }
  };

  useEffect(() => {
    if (firestoreNotice) {
      showAdminToast(firestoreNotice);
      clearFirestoreNotice();
    }
  }, [firestoreNotice, clearFirestoreNotice]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!selectedUnassignedOrderId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !previewDocContext) {
        setSelectedUnassignedOrderId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedUnassignedOrderId, previewDocContext]);

  const handleToggleSupportResolved = (ticketId: string) => {
    toggleSupportRequestResolved(ticketId);
  };

  const handleExportOrdersCsv = () => {
    const headers = [
      'Child Order ID',
      'Parent Order ID',
      'Date & Time',
      'Customer Name',
      'Mobile',
      'District',
      'State',
      'Service',
      'Status',
      'Payment Mode',
      'Fee (INR)',
    ];
    const rows = allChildren.map((item) => [
      item.id,
      item.parentOrderId,
      item.createdAt,
      item.customerName,
      item.applicantMobile ?? item.parentApplicantMobile ?? '',
      item.customerDistrict,
      item.customerState,
      pick(item.serviceTitle),
      item.status,
      item.paymentProvider,
      item.feeSnapshotInr,
    ]);

    const csvContent = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((r) => r.map(escapeCsvCell).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bharat-center-orders-${toLocalDateInputValue(new Date())}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showAdminToast(`Exported ${allChildren.length} orders to CSV successfully.`);
  };

  const handleSaveBroadcastNotice = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = broadcastDraft.trim();
    setBroadcastNotice(cleaned);
    try {
      if (cleaned) {
        window.localStorage.setItem(BROADCAST_NOTICE_STORAGE_KEY, cleaned);
      } else {
        window.localStorage.removeItem(BROADCAST_NOTICE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage error
    }
    setBroadcastModalOpen(false);
    showAdminToast(
      cleaned
        ? 'Broadcast notice updated for customers.'
        : 'Broadcast notice cleared.'
    );
  };

  const openSupportTicketsCount = supportRequests.filter((r) => !r.resolved).length;

  const handleSelectSection = (nextSection: string) => {
    setSection(nextSection);
    setSelectedOverviewOrderId(null);
  };

  useEffect(() => {
    if (!filterDropdownOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target as Node)) {
        setFilterDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [filterDropdownOpen]);

  const toggleOrderRow = (childId: string) => {
    setExpandedOrderIds((prev) => ({...prev, [childId]: !prev[childId]}));
  };

  const allChildren = orders.flatMap((parent) =>
    parent.children.map((child) => ({
      ...child,
      customerName: parent.customerName,
      parentApplicantMobile: parent.applicantMobile,
      paymentProvider: parent.paymentProvider,
      paymentStatus: parent.paymentStatus,
      razorpayOrderId: parent.razorpayOrderId,
      razorpayPaymentId: parent.razorpayPaymentId,
      customerState: parent.customerState,
      customerDistrict: parent.customerDistrict,
      createdAt: parent.createdAt,
    }))
  );

  const pendingQueue = allChildren.filter(
    (c) =>
      !['Completed', 'Cancelled', 'Rejected / Unable to Process'].includes(c.status) &&
      (c.status === 'Pending' || c.adminHandler === 'unassigned')
  );
  const processingCount = allChildren.filter((c) =>
    ['Processing', 'Under Review', 'Submitted', 'External Processing', 'Need Information'].includes(
      c.status
    )
  ).length;
  const completedCount = allChildren.filter((c) => c.status === 'Completed').length;
  const totalRevenue = orders
    .filter((p) => p.paymentStatus === 'Paid' || p.paymentStatus === 'Verified Paid')
    .reduce((sum, p) => sum + (Number(p.totalSnapshotInr) || 0), 0);

  const filteredOrders = allChildren.filter((item) => {
    if (!matchesTimeFilter(item.createdAt, timeFilter, customDate)) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      item.id.toLowerCase().includes(q) ||
      item.parentOrderId.toLowerCase().includes(q) ||
      item.customerName.toLowerCase().includes(q) ||
      (item.applicantMobile ?? item.parentApplicantMobile ?? '').toLowerCase().includes(q) ||
      item.customerState.toLowerCase().includes(q) ||
      item.customerDistrict.toLowerCase().includes(q) ||
      item.serviceTitle.en.toLowerCase().includes(q)
    );
  });

  const activeTimeFilterLabel =
    timeFilter === 'custom' && customDate
      ? `Date: ${customDate}`
      : (TIME_FILTER_OPTIONS.find((opt) => opt.id === timeFilter)?.label ?? 'All Orders (All Time)');

  const selectedOverviewOrder = selectedOverviewOrderId
    ? allChildren.find((item) => item.id === selectedOverviewOrderId) ?? null
    : null;

  const selectedUnassignedOrder = selectedUnassignedOrderId
    ? allChildren.find((item) => item.id === selectedUnassignedOrderId) ?? null
    : null;

  const handleUnassignedQueueAction = (
    parentOrderId: string,
    childOrderId: string,
    nextStatus: OrderStatus,
    closeDrawer = false
  ) => {
    updateChildOrderStatus(parentOrderId, childOrderId, nextStatus);
    const shortLabel =
      nextStatus === 'Rejected / Unable to Process' ? 'Rejected' : nextStatus;
    showAdminToast(`${childOrderId} moved to ${shortLabel}.`);
    if (closeDrawer || selectedUnassignedOrderId === childOrderId) {
      setSelectedUnassignedOrderId(null);
    }
  };

  const renderStatusControls = (
    parentOrderId: string,
    childId: string,
    currentStatus: OrderStatus
  ) => (
    <div
      role="group"
      aria-label={`Update status for ${childId}`}
      onClick={(e) => e.stopPropagation()}
      className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5"
    >
      {ADMIN_QUICK_STATUSES.map((opt) => {
        const active = currentStatus === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              updateChildOrderStatus(parentOrderId, childId, opt.value);
            }}
            aria-pressed={active}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
              active
                ? opt.value === 'Completed'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : opt.value === 'Processing'
                    ? 'bg-[#1662D4] text-white shadow-2xs'
                    : 'bg-amber-500 text-white shadow-2xs'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <AdminLayout activeSection={section} onSelectSection={handleSelectSection}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">{t.admin.title}</h1>
            <p className="mt-1 text-sm text-slate-600">{t.admin.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
              <Shield className="h-4 w-4" aria-hidden="true" />
              <span>{t.admin.scopeBadge}</span>
            </span>
          </div>
        </div>

        {section === 'overview' && selectedOverviewOrder && (
          <div className="space-y-5">
            {/* Back to Overview Button */}
            <div>
              <button
                type="button"
                onClick={() => setSelectedOverviewOrderId(null)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-[#1662D4] transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Overview</span>
              </button>
            </div>

            {/* Full Order Header Card */}
            <section className="fintech-card rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-[#2563EB]">
                      {selectedOverviewOrder.id}
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="font-mono text-slate-500">
                      Parent: {selectedOverviewOrder.parentOrderId}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold border ${
                        selectedOverviewOrder.paymentStatus === 'Paid' ||
                        selectedOverviewOrder.paymentStatus === 'Verified Paid'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                          : 'bg-amber-50 text-amber-700 border-amber-200/70'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{selectedOverviewOrder.paymentStatus}</span>
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#0F172A]">
                    {pick(selectedOverviewOrder.serviceTitle)}
                  </h2>
                  <p className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-mono">{selectedOverviewOrder.createdAt}</span>
                    <span>·</span>
                    <span>Paid via {selectedOverviewOrder.paymentProvider}</span>
                    {selectedOverviewOrder.razorpayPaymentId && (
                      <>
                        <span>·</span>
                        <span className="font-mono font-semibold text-slate-700">
                          Razorpay ID: {selectedOverviewOrder.razorpayPaymentId}
                        </span>
                      </>
                    )}
                    <span>·</span>
                    <span>
                      {selectedOverviewOrder.customerDistrict}, {selectedOverviewOrder.customerState}
                    </span>
                  </p>
                </div>

                <div className="text-left sm:text-right space-y-1.5 shrink-0">
                  <p className="font-mono text-2xl font-extrabold text-emerald-700 tabular-nums">
                    ₹{selectedOverviewOrder.feeSnapshotInr}
                  </p>
                  <StatusLabel status={selectedOverviewOrder.status} />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-600">
                  Update Order Status (syncs live with Customer My Orders):
                </span>
                {renderStatusControls(
                  selectedOverviewOrder.parentOrderId,
                  selectedOverviewOrder.id,
                  selectedOverviewOrder.status
                )}
              </div>
            </section>

            {/* Customer Submitted Details Card */}
            <section className="fintech-card rounded-2xl p-5 sm:p-6 space-y-3.5">
              <h3 className="text-sm font-bold text-[#0F172A]">Customer Submitted Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
                  <p className="text-[11px] font-medium text-slate-500">Applicant Name</p>
                  <p className="mt-0.5 font-semibold text-[#0F172A]">
                    {selectedOverviewOrder.customerName}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
                  <p className="text-[11px] font-medium text-slate-500">Mobile No.</p>
                  <p className="mt-0.5 font-mono font-semibold text-[#0F172A] flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                    <span>
                      {selectedOverviewOrder.applicantMobile ??
                        selectedOverviewOrder.parentApplicantMobile ??
                        '+91 98XXXXXX10'}
                    </span>
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
                  <p className="text-[11px] font-medium text-slate-500">State / District</p>
                  <p className="mt-0.5 font-semibold text-[#0F172A]">
                    {selectedOverviewOrder.customerDistrict}, {selectedOverviewOrder.customerState}
                  </p>
                </div>

                {selectedOverviewOrder.submittedFormDetails?.map((field) => (
                  <div
                    key={field.label}
                    className="rounded-xl border border-blue-100 bg-blue-50/40 px-3.5 py-2.5"
                  >
                    <p className="text-[11px] font-medium text-slate-500">{field.label}</p>
                    <p className="mt-0.5 font-semibold text-[#0F172A] break-all">{field.value}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Uploaded Documents Card */}
            <section className="fintech-card rounded-2xl p-5 sm:p-6 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-[#0F172A]">Uploaded Documents</h3>
                  <span className="font-mono text-xs text-slate-500">
                    {selectedOverviewOrder.uploadedDocuments &&
                    selectedOverviewOrder.uploadedDocuments.length > 0
                      ? `${selectedOverviewOrder.uploadedDocuments.length} files`
                      : `${selectedOverviewOrder.linkedDocLabels.length} files`}
                  </span>
                </div>

                {selectedOverviewOrder.uploadedDocuments &&
                  selectedOverviewOrder.uploadedDocuments.length >= 2 && (
                    <button
                      type="button"
                      disabled={downloadingKey === `all:${selectedOverviewOrder.id}`}
                      onClick={() =>
                        void handleDownloadAllDocuments(
                          selectedOverviewOrder.uploadedDocuments ?? [],
                          selectedOverviewOrder.id,
                          selectedOverviewOrder.customerName
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {downloadingKey === `all:${selectedOverviewOrder.id}`
                          ? 'Downloading...'
                          : 'Download All'}
                      </span>
                    </button>
                  )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedOverviewOrder.uploadedDocuments &&
                selectedOverviewOrder.uploadedDocuments.length > 0
                  ? selectedOverviewOrder.uploadedDocuments.map((doc) => {
                      const docSource = getDocumentSourceUrl(doc);
                      const isImg = isImageDocument(doc);
                      const isBusy =
                        downloadingKey === `${selectedOverviewOrder.id}:${doc.id}` ||
                        downloadingKey === `all:${selectedOverviewOrder.id}`;

                      return (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {isImg && docSource ? (
                              <img
                                src={docSource}
                                alt={doc.fileName}
                                className="h-10 w-10 rounded-lg object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                                <FileText className="h-5 w-5" aria-hidden="true" />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="font-mono text-xs font-semibold text-[#0F172A] truncate">
                                {doc.fileName}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {doc.slotLabel.replace(/^Upload\s+/i, '')} · {doc.sizeLabel}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isImg && docSource && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewDocContext({
                                    doc,
                                    orderId: selectedOverviewOrder.id,
                                    customerName: selectedOverviewOrder.customerName,
                                  })
                                }
                                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-[#1662D4] hover:bg-blue-100 transition-colors cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>View</span>
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void downloadSingleDocument(
                                  doc,
                                  selectedOverviewOrder.id,
                                  selectedOverviewOrder.customerName
                                )
                              }
                              aria-label={`Download ${doc.fileName}`}
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-[#0F172A] hover:border-blue-300 hover:bg-blue-50 hover:text-[#1662D4] disabled:opacity-60 transition-colors cursor-pointer"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{isBusy ? '...' : 'Download'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  : selectedOverviewOrder.linkedDocLabels.map((label) => (
                      <div
                        key={label}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                          <FileText className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-xs font-medium text-[#0F172A] truncate">
                          {label}
                        </span>
                      </div>
                    ))}
              </div>
            </section>

            {/* Internal Admin Note Section */}
            <section className="fintech-card rounded-2xl p-5 sm:p-6 space-y-2">
              <h3 className="text-sm font-bold text-[#0F172A]">
                Internal Admin Note (Hidden from Customer)
              </h3>
              <p className="rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700">
                {selectedOverviewOrder.adminInternalNote}
              </p>
            </section>
          </div>
        )}

        {section === 'overview' && !selectedOverviewOrder && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <div className="fintech-card rounded-2xl p-4">
                <p className="text-xs text-slate-500">Total Revenue</p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                  ₹{totalRevenue.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="fintech-card rounded-2xl p-4">
                <p className="text-xs text-slate-500">Total Orders</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#0F172A] tabular-nums">
                  {orders.length}
                  <span className="ml-1 text-xs font-medium text-slate-400">
                    ({allChildren.length} srv)
                  </span>
                </p>
              </div>
              <div className="fintech-card rounded-2xl p-4">
                <p className="text-xs text-slate-500">Pending Queue</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#D97706] tabular-nums">
                  {pendingQueue.length}
                </p>
              </div>
              <div className="fintech-card rounded-2xl p-4">
                <p className="text-xs text-slate-500">In Processing</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#2563EB] tabular-nums">
                  {processingCount}
                </p>
              </div>
              <div className="fintech-card rounded-2xl p-4">
                <p className="text-xs text-slate-500">Completed</p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                  {completedCount}
                </p>
              </div>
            </div>

            {/* 1. Analytics & Growth Section Directly Below KPI Cards */}
            <AdminAnalyticsSection orders={orders} />

            {/* 2 & 3. Internally Scrollable Live Nationwide Order Queue with Clickable Rows */}
            <div className="fintech-card rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#0F172A]">Live Nationwide Order Queue</h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Click any order row to open full details, or update status live (Pending → Processing → Completed).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectSection('orders')}
                  className="text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Open full workbench →
                </button>
              </div>
              <div className="max-h-[420px] overflow-y-auto overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Child / Parent</th>
                      <th className="px-5 py-3 font-semibold">Service &amp; Applicant</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold">Quick Update</th>
                      <th className="px-5 py-3 font-semibold text-right">Fee</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {allChildren.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedOverviewOrderId(item.id)}
                        className="cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-5 py-3 font-mono font-semibold text-[#0F172A] whitespace-nowrap">
                          <span className="text-[#2563EB]">{item.id}</span>
                          <span className="text-slate-400 font-normal"> / {item.parentOrderId}</span>
                          <p className="font-sans text-[10px] font-normal text-slate-500 mt-0.5">
                            {item.createdAt}
                          </p>
                        </td>
                        <td className="px-5 py-3 text-slate-800">
                          <p className="font-semibold text-[#0F172A]">{pick(item.serviceTitle)}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {item.customerName}
                            {item.applicantMobile || item.parentApplicantMobile
                              ? ` · ${item.applicantMobile ?? item.parentApplicantMobile}`
                              : ''}{' '}
                            · {item.paymentProvider}
                          </p>
                        </td>
                        <td className="px-5 py-3">
                          <StatusLabel status={item.status} />
                        </td>
                        <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
                          {renderStatusControls(item.parentOrderId, item.id, item.status)}
                        </td>
                        <td className="px-5 py-3 text-right font-mono font-semibold text-[#0F172A] tabular-nums">
                          ₹{item.feeSnapshotInr}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 1. Customer Support & Callback Requests Card */}
            <section
              aria-labelledby="admin-support-requests-heading"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm mt-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#1662D4]">
                    <Headphones className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2
                      id="admin-support-requests-heading"
                      className="text-sm sm:text-base font-bold text-[#0F172A]"
                    >
                      Customer Support &amp; Callback Requests
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Recent customer queries and callback requests requiring team follow-up
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
                    openSupportTicketsCount > 0
                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {openSupportTicketsCount > 0
                    ? `${openSupportTicketsCount} Open`
                    : 'All Resolved'}
                </span>
              </div>

              <ul className="divide-y divide-slate-100">
                {supportRequests.map((ticket) => (
                  <li
                    key={ticket.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                        <span className="font-bold text-[#0F172A]">{ticket.customerName}</span>
                        <a
                          href={`tel:${ticket.mobile.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#1662D4] hover:underline"
                          title={`Call ${ticket.customerName}`}
                        >
                          <PhoneCall className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{ticket.mobile}</span>
                        </a>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="font-mono text-[11px] font-bold text-[#2563EB]">
                          {ticket.orderRef}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500">
                          ({ticket.serviceLabel})
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 leading-snug">{ticket.queryNote}</p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <span className="font-mono text-[11px] text-slate-400 whitespace-nowrap">
                        {ticket.timeLabel}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleToggleSupportResolved(ticket.id)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          ticket.resolved
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70'
                            : 'border-slate-300 bg-white text-slate-700 hover:border-[#1662D4] hover:text-[#1662D4]'
                        }`}
                      >
                        {ticket.resolved ? (
                          <>
                            <Check className="h-3 w-3 stroke-[2.75]" aria-hidden="true" />
                            <span>Resolved</span>
                          </>
                        ) : (
                          <span>Mark Resolved</span>
                        )}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* 2. Quick Admin Shortcuts Strip (Bottom Row) */}
            <section aria-labelledby="quick-admin-shortcuts-heading" className="mt-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="quick-admin-shortcuts-heading"
                  className="text-sm font-bold text-[#0F172A]"
                >
                  Quick Admin Shortcuts
                </h2>
                {broadcastNotice && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1662D4] max-w-[260px] truncate">
                    <Megaphone className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">Active notice live</span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => handleSelectSection('services')}
                  className="group flex flex-col items-start gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-2xs hover:border-blue-400 hover:shadow-sm transition-all cursor-pointer"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1662D4] group-hover:bg-[#1662D4] group-hover:text-white transition-colors">
                    <SlidersHorizontal className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs sm:text-[13px] font-bold text-[#0F172A]">
                      Edit Services &amp; Pricing
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Update fees &amp; checklists
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleExportOrdersCsv}
                  className="group flex flex-col items-start gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-2xs hover:border-blue-400 hover:shadow-sm transition-all cursor-pointer"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <Download className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs sm:text-[13px] font-bold text-[#0F172A]">
                      Export Orders (CSV)
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Download {allChildren.length} order rows
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setBroadcastDraft(broadcastNotice);
                    setBroadcastModalOpen(true);
                  }}
                  className="group flex flex-col items-start gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-2xs hover:border-blue-400 hover:shadow-sm transition-all cursor-pointer"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                    <Megaphone className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs sm:text-[13px] font-bold text-[#0F172A]">
                      Broadcast Notice
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Post customer banner
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectSection('customers')}
                  className="group flex flex-col items-start gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-2xs hover:border-blue-400 hover:shadow-sm transition-all cursor-pointer"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <Users className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs sm:text-[13px] font-bold text-[#0F172A]">
                      Customer Database
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      View audited records
                    </p>
                  </div>
                </button>
              </div>
            </section>
          </div>
        )}

        {section === 'orders' && (
          <div className="space-y-4">
            {/* 1. Top Search & Time Filter Bar */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[240px] max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Order ID, mobile, service, state, or district..."
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              {/* Time-Based Filter Dropdown Button */}
              <div ref={filterMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setFilterDropdownOpen((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={filterDropdownOpen}
                  className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    timeFilter !== 'all'
                      ? 'border-[#1662D4] bg-blue-50/80 text-[#1662D4]'
                      : 'border-slate-300 bg-white text-[#0F172A] hover:border-blue-400'
                  }`}
                >
                  <Filter className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Filter</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                      filterDropdownOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {filterDropdownOpen && (
                  <div
                    role="menu"
                    aria-label="Filter orders by time range"
                    className="absolute left-0 sm:left-auto sm:right-0 z-30 mt-1.5 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
                  >
                    <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      <span>Filter by Time</span>
                    </p>
                    {TIME_FILTER_OPTIONS.map((opt) => {
                      const isSelected = timeFilter === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isSelected}
                          onClick={() => {
                            setTimeFilter(opt.id);
                            setFilterDropdownOpen(false);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-blue-50 text-[#1662D4] font-semibold'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            {opt.id === 'custom' && (
                              <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            )}
                            <span>{opt.label}</span>
                          </span>
                          {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#1662D4]" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Inline Date Picker when Custom Date is selected */}
              {timeFilter === 'custom' && (
                <input
                  type="date"
                  aria-label="Select custom order date"
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  className="h-10 rounded-xl border border-[#1662D4]/60 bg-white px-3 font-mono text-xs font-medium text-[#0F172A] focus:border-[#1662D4] focus:outline-none"
                />
              )}

              {/* Active Filter + Matching Order Count Badge */}
              <div className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-600 whitespace-nowrap">
                <span className="font-semibold text-[#0F172A]">{activeTimeFilterLabel}</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="font-mono font-bold text-[#1662D4] tabular-nums">
                  {filteredOrders.length} {filteredOrders.length === 1 ? 'order' : 'orders'}
                </span>
              </div>
            </div>

            {/* 2 & 3. Compact 1-Line Collapsible Order Rows */}
            {filteredOrders.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-2.5">
                <p className="text-sm font-bold text-[#0F172A]">No orders found for this filter</p>
                <p className="text-xs text-slate-500">
                  Try selecting a broader time window or clearing your search query.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTimeFilter('all');
                    setSearch('');
                  }}
                  className="inline-flex h-9 items-center justify-center rounded-xl bg-[#1662D4] px-4 text-xs font-semibold text-white hover:bg-[#124FAD] transition-colors cursor-pointer"
                >
                  Show All Orders
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredOrders.map((item) => {
                  const isExpanded = Boolean(expandedOrderIds[item.id]);
                  const mobileText = item.applicantMobile ?? item.parentApplicantMobile;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border bg-white transition-all overflow-hidden ${
                        isExpanded
                          ? 'border-blue-400 shadow-sm'
                          : 'border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      {/* Compact Single-Line Overview Row (Click to Expand) */}
                      <div
                        role="button"
                        tabIndex={0}
                        aria-expanded={isExpanded}
                        onClick={() => toggleOrderRow(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            toggleOrderRow(item.id);
                          }
                        }}
                        className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 cursor-pointer select-none"
                      >
                        <div className="flex flex-wrap lg:flex-nowrap items-center gap-x-3 gap-y-1 min-w-0 flex-1">
                          {/* Order ID */}
                          <span className="font-mono text-xs font-bold text-[#2563EB] shrink-0">
                            {item.id}
                          </span>

                          {/* Service Name */}
                          <span className="text-xs sm:text-[13px] font-bold text-[#0F172A] truncate max-w-[210px] sm:max-w-[240px]">
                            {pick(item.serviceTitle)}
                          </span>

                          {/* Customer Name & Mobile */}
                          <span className="text-xs text-slate-600 truncate">
                            {item.customerName}
                            {mobileText ? ` • ${mobileText}` : ''}
                          </span>

                          {/* Order Date & Time */}
                          <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap shrink-0 lg:ml-auto">
                            {item.createdAt}
                          </span>
                        </div>

                        {/* Right Side: Amount + Status Pill + Chevron */}
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="font-mono text-xs sm:text-[13px] font-bold text-emerald-700 tabular-nums">
                            ₹{item.feeSnapshotInr}
                          </span>

                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${getOrderStatusPillClasses(
                              item.status
                            )}`}
                          >
                            {item.status}
                          </span>

                          <span
                            aria-hidden="true"
                            className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-slate-400"
                          >
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4 text-[#1662D4]" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Expanded Full Order Details Panel */}
                      {isExpanded && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="border-t border-slate-100 bg-slate-50/40 px-4 py-4 space-y-3.5"
                        >
                          {/* Meta Bar + Live Status Switcher Buttons */}
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span>
                                Parent:{' '}
                                <strong className="font-mono text-[#0F172A]">
                                  {item.parentOrderId}
                                </strong>
                              </span>
                              {mobileText && (
                                <span className="inline-flex items-center gap-1 font-mono text-slate-700">
                                  <Phone className="h-3 w-3 text-[#2563EB]" aria-hidden="true" />
                                  {mobileText}
                                </span>
                              )}
                              <span>
                                · {item.customerDistrict}, {item.customerState}
                              </span>
                              <span>· Paid via {item.paymentProvider}</span>
                              <span
                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold border ${
                                  item.paymentStatus === 'Paid' ||
                                  item.paymentStatus === 'Verified Paid'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                                    : 'bg-amber-50 text-amber-700 border-amber-200/70'
                                }`}
                              >
                                <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>{item.paymentStatus}</span>
                              </span>
                              {item.razorpayPaymentId && (
                                <span className="font-mono text-[11px] font-semibold text-slate-700">
                                  · {item.razorpayPaymentId}
                                </span>
                              )}
                            </p>

                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-semibold text-slate-500">
                                Update Status:
                              </span>
                              {renderStatusControls(item.parentOrderId, item.id, item.status)}
                            </div>
                          </div>

                          {/* Customer Submitted Details */}
                          {item.submittedFormDetails && item.submittedFormDetails.length > 0 && (
                            <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-3 space-y-2">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-[#1662D4]">
                                Customer Submitted Details
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                                {item.submittedFormDetails.map((field) => (
                                  <div
                                    key={field.label}
                                    className="rounded-lg bg-white border border-slate-200/80 px-2.5 py-1.5"
                                  >
                                    <p className="text-[10px] font-medium text-slate-500">
                                      {field.label}
                                    </p>
                                    <p className="font-semibold text-[#0F172A] break-all">
                                      {field.value}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Uploaded Documents */}
                          {((item.uploadedDocuments && item.uploadedDocuments.length > 0) ||
                            item.linkedDocLabels.length > 0) && (
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                  Uploaded Documents
                                </p>
                                {item.uploadedDocuments && item.uploadedDocuments.length >= 2 && (
                                  <button
                                    type="button"
                                    disabled={downloadingKey === `all:${item.id}`}
                                    onClick={() =>
                                      void handleDownloadAllDocuments(
                                        item.uploadedDocuments ?? [],
                                        item.id,
                                        item.customerName
                                      )
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60 transition-colors cursor-pointer"
                                  >
                                    <Download className="h-3 w-3" aria-hidden="true" />
                                    <span>
                                      {downloadingKey === `all:${item.id}`
                                        ? 'Downloading...'
                                        : 'Download All'}
                                    </span>
                                  </button>
                                )}
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {item.uploadedDocuments && item.uploadedDocuments.length > 0
                                  ? item.uploadedDocuments.map((doc) => {
                                      const docSource = getDocumentSourceUrl(doc);
                                      const isImg = isImageDocument(doc);
                                      const isBusy =
                                        downloadingKey === `${item.id}:${doc.id}` ||
                                        downloadingKey === `all:${item.id}`;

                                      return (
                                        <div
                                          key={doc.id}
                                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                                        >
                                          {isImg && docSource ? (
                                            <img
                                              src={docSource}
                                              alt={doc.fileName}
                                              className="h-7 w-7 rounded-md object-cover border border-slate-200 shrink-0"
                                            />
                                          ) : (
                                            <FileText
                                              className="h-4 w-4 text-[#2563EB] shrink-0"
                                              aria-hidden="true"
                                            />
                                          )}
                                          <div className="min-w-0">
                                            <p className="font-mono text-[11px] font-semibold text-[#0F172A] max-w-[160px] truncate">
                                              {doc.fileName}
                                            </p>
                                            <p className="text-[10px] text-slate-500">
                                              {doc.slotLabel.replace(/^Upload\s+/i, '')} ·{' '}
                                              {doc.sizeLabel}
                                            </p>
                                          </div>
                                          <div className="ml-1 inline-flex items-center gap-1">
                                            {isImg && docSource && (
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  setPreviewDocContext({
                                                    doc,
                                                    orderId: item.id,
                                                    customerName: item.customerName,
                                                  })
                                                }
                                                className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-1 text-[10px] font-bold text-[#1662D4] hover:bg-blue-100 cursor-pointer"
                                              >
                                                <Eye className="h-3 w-3" aria-hidden="true" />
                                                <span>View</span>
                                              </button>
                                            )}
                                            <button
                                              type="button"
                                              disabled={isBusy}
                                              onClick={() =>
                                                void downloadSingleDocument(
                                                  doc,
                                                  item.id,
                                                  item.customerName
                                                )
                                              }
                                              aria-label={`Download ${doc.fileName}`}
                                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-bold text-[#0F172A] hover:border-blue-300 hover:bg-blue-50 hover:text-[#1662D4] disabled:opacity-60 cursor-pointer"
                                            >
                                              <Download className="h-3 w-3" aria-hidden="true" />
                                              <span>{isBusy ? '...' : 'Download'}</span>
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    })
                                  : item.linkedDocLabels.map((label) => (
                                      <span
                                        key={label}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] text-slate-700"
                                      >
                                        <FileText
                                          className="h-3.5 w-3.5 text-[#2563EB]"
                                          aria-hidden="true"
                                        />
                                        {label}
                                      </span>
                                    ))}
                              </div>
                            </div>
                          )}

                          {/* Internal Admin Note Box */}
                          <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs text-slate-700">
                            <strong className="text-[#0F172A]">
                              Internal Admin Note (Hidden from Customer):
                            </strong>{' '}
                            {item.adminInternalNote}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {section === 'unassigned' && (
          <div className="fintech-card rounded-2xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">
                  Pending &amp; Unassigned Orders Queue ({pendingQueue.length})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Click any row to view full details &amp; documents, or take instant action.
                </p>
              </div>
            </div>

            {pendingQueue.length === 0 ? (
              <div className="p-6">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-6 text-center space-y-1.5">
                  <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" aria-hidden="true" />
                  <p className="text-sm font-bold text-emerald-950">All caught up!</p>
                  <p className="text-xs text-emerald-800">
                    There are no pending or unassigned orders right now.
                  </p>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 bg-white">
                {pendingQueue.map((item) => {
                  const isPaid =
                    item.paymentStatus === 'Paid' || item.paymentStatus === 'Verified Paid';
                  const locationText = formatCompactLocation(
                    item.customerDistrict,
                    item.customerState
                  );

                  return (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedUnassignedOrderId(item.id)}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return;
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedUnassignedOrderId(item.id);
                        }
                      }}
                      className="group flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 px-5 py-3 hover:bg-blue-50/40 focus:outline-none focus:bg-blue-50/50 transition-colors cursor-pointer"
                    >
                      {/* Left / Main Single-Line Summary */}
                      <div className="flex flex-wrap lg:flex-nowrap items-center gap-x-2.5 gap-y-1.5 min-w-0 flex-1">
                        <span className="font-mono text-xs font-bold text-[#2563EB] shrink-0 whitespace-nowrap">
                          {item.id}
                        </span>
                        <span className="text-slate-300 hidden sm:inline shrink-0" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs font-semibold text-[#0F172A] truncate max-w-[180px] shrink-0">
                          {pick(item.serviceTitle)}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold border shrink-0 whitespace-nowrap tabular-nums ${
                            isPaid
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                              : 'bg-amber-50 text-amber-700 border-amber-200/80'
                          }`}
                        >
                          ₹{item.feeSnapshotInr} · {item.paymentStatus}
                        </span>
                        <span className="text-xs text-slate-600 truncate min-w-0">
                          <span className="font-semibold text-[#0F172A]">
                            {item.customerName}
                          </span>
                          <span className="text-slate-400"> · </span>
                          <span>{locationText}</span>
                        </span>
                        <span className="shrink-0">
                          <StatusLabel status={item.status} adminHandler={item.adminHandler} badge />
                        </span>
                      </div>

                      {/* Right Quick Actions (stopPropagation prevents opening detail drawer) */}
                      <div
                        className="flex items-center gap-1.5 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUnassignedQueueAction(
                              item.parentOrderId,
                              item.id,
                              'Processing'
                            );
                          }}
                          className="inline-flex items-center rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#1662D4] hover:border-[#1662D4] hover:bg-[#1662D4] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Processing
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUnassignedQueueAction(
                              item.parentOrderId,
                              item.id,
                              'Completed'
                            );
                          }}
                          className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Completed
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUnassignedQueueAction(
                              item.parentOrderId,
                              item.id,
                              'Rejected / Unable to Process'
                            );
                          }}
                          className="inline-flex items-center rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:border-red-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Reject
                        </button>
                        <ChevronRight
                          className="h-4 w-4 text-slate-300 group-hover:text-[#2563EB] transition-colors hidden sm:block ml-0.5 shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {section === 'services' && (
          <div className="fintech-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">Service Catalogue &amp; Pricing</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Manage assistance fees, document checklists, team ETAs, and active status synced live with Firestore.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setServiceModalMode('create');
                  setEditingService(null);
                  setServiceModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1662D4] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#124FAD] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add New Service</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold">Sub-Service</th>
                    <th className="px-5 py-3 font-semibold">Team ETA</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold text-right">Assistance Fee</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allServiceCategories.flatMap((cat) =>
                    cat.subServices.map((srv) => {
                      const isActive = srv.active !== false;
                      return (
                        <tr
                          key={srv.id}
                          className={`hover:bg-slate-50/70 ${!isActive ? 'opacity-65' : ''}`}
                        >
                          <td className="px-5 py-3 font-mono font-semibold text-[#2563EB] whitespace-nowrap">
                            {cat.code}
                          </td>
                          <td className="px-5 py-3 text-[#0F172A]">
                            <p className="font-semibold">{pick(srv.title)}</p>
                            <p className="text-[11px] text-slate-400">
                              {srv.requiredDocuments.length}{' '}
                              {srv.requiredDocuments.length === 1 ? 'document' : 'documents'}
                            </p>
                          </td>
                          <td className="px-5 py-3 text-slate-600">{pick(srv.teamEtaLabel)}</td>
                          <td className="px-5 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                                isActive
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                            >
                              {isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right font-mono font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                            ₹{srv.placeholderAssistanceFeeInr}
                          </td>
                          <td className="px-5 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setServiceModalMode('edit');
                                  setEditingService(srv);
                                  setServiceModalOpen(true);
                                }}
                                aria-label={`Edit ${srv.title.en}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-[#1662D4] transition-colors cursor-pointer"
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDeletingServiceCtx({service: srv, categoryCode: cat.code})
                                }
                                aria-label={`Delete ${srv.title.en}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-red-700 hover:border-red-300 hover:bg-red-100 transition-colors cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {section === 'customers' && (
          <div className="fintech-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">
                  Customer Database (Audited Access)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Live registered customer profiles synced from Firebase Authentication &amp; Cloud Firestore.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1662D4]">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {registeredUsers.length}{' '}
                  {registeredUsers.length === 1 ? 'Customer' : 'Customers'}
                </span>
              </span>
            </div>

            {registeredUsers.length === 0 ? (
              <div className="p-8 text-center space-y-1.5 text-xs text-slate-500">
                <p className="text-sm font-semibold text-[#0F172A]">No registered customers synced yet</p>
                <p>
                  Customer profiles created via Mobile Sign Up or Continue with Google will appear here automatically in real time.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Customer Name</th>
                      <th className="px-5 py-3 font-semibold">Mobile</th>
                      <th className="px-5 py-3 font-semibold">Email</th>
                      <th className="px-5 py-3 font-semibold">State / District</th>
                      <th className="px-5 py-3 font-semibold">Sign-In Method</th>
                      <th className="px-5 py-3 font-semibold text-right">Registered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {registeredUsers.map((cust) => (
                      <tr key={cust.uid} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-semibold text-[#0F172A]">
                          {cust.fullName}
                        </td>
                        <td className="px-5 py-3 font-mono text-slate-700 whitespace-nowrap">
                          {cust.mobile
                            ? cust.mobile.startsWith('+91')
                              ? cust.mobile
                              : `+91 ${cust.mobile}`
                            : '—'}
                        </td>
                        <td className="px-5 py-3 text-slate-600">
                          {cust.email &&
                          !cust.email.toLowerCase().endsWith('@bharatcenter.in') &&
                          !cust.email.toLowerCase().endsWith('@mobile.bharatcenter.in')
                            ? cust.email
                            : '—'}
                        </td>
                        <td className="px-5 py-3 text-slate-700">
                          {cust.state || cust.district
                            ? [cust.district, cust.state].filter(Boolean).join(', ')
                            : '—'}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                              cust.authProvider === 'google'
                                ? 'border-blue-200 bg-blue-50 text-[#1662D4]'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {cust.authProvider === 'google' ? 'Google' : 'Mobile'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-[11px] text-slate-500 whitespace-nowrap">
                          {cust.createdAtLabel || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {section === 'audit' && (
          <div className="space-y-4">
            <div className="fintech-card rounded-2xl p-6 space-y-3 text-xs text-slate-600">
              <h2 className="text-base font-bold text-[#0F172A]">Settings &amp; Audit Trail</h2>
              <div className="flex items-start gap-2 rounded-xl border border-blue-200/70 bg-blue-50/60 p-3.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                <span>
                  Critical owner actions (changing owner mobile/password, exporting data, editing operational settings) require step-up OTP verification.
                </span>
              </div>
              <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                <span>
                  Order status updates sync live via centralized persistent storage across Customer My Orders and Owner Admin Dashboard.
                </span>
              </div>
            </div>

            <div className="fintech-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">Admin Session</h3>
                <p className="mt-1 text-xs text-slate-600">
                  Sign out of the Owner / Admin Dashboard on this device and return to the Admin Login screen.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void onLogout()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:border-red-300 hover:bg-red-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Unassigned Order Details Drawer */}
      {selectedUnassignedOrder && (() => {
        const detail = selectedUnassignedOrder;
        const isPaid =
          detail.paymentStatus === 'Paid' || detail.paymentStatus === 'Verified Paid';
        const formDetails = detail.submittedFormDetails ?? [];
        const mothersNameField = formDetails.find((f) => /mother/i.test(f.label));
        const otherFormDetails = formDetails.filter((f) => f !== mothersNameField);
        const docs = detail.uploadedDocuments ?? [];
        const mobileNumber = detail.applicantMobile ?? detail.parentApplicantMobile ?? '—';

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="unassigned-detail-title"
            className="fixed inset-0 z-50 flex justify-end bg-slate-900/55 backdrop-blur-xs"
            onClick={() => setSelectedUnassignedOrderId(null)}
          >
            <div
              className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-[#2563EB]">{detail.id}</span>
                    <span className="text-slate-300">|</span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {detail.parentOrderId}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold border ${
                        isPaid
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                          : 'bg-amber-50 text-amber-700 border-amber-200/80'
                      }`}
                    >
                      ₹{detail.feeSnapshotInr} · {detail.paymentStatus}
                    </span>
                    <StatusLabel status={detail.status} adminHandler={detail.adminHandler} badge />
                  </div>
                  <h3
                    id="unassigned-detail-title"
                    className="text-base sm:text-lg font-extrabold tracking-tight text-[#0F172A] truncate"
                  >
                    {pick(detail.serviceTitle)}
                  </h3>
                  <p className="text-[11px] font-mono text-slate-500">{detail.createdAt}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedUnassignedOrderId(null)}
                  aria-label="Close order details"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] transition-colors cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
                {/* Core Applicant & Payment Details */}
                <section className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Order &amp; Applicant Details
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                        <User className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                        <span>Customer Name</span>
                      </p>
                      <p className="mt-0.5 font-semibold text-[#0F172A]">
                        {detail.customerName}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                        <Phone className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                        <span>Mobile Number</span>
                      </p>
                      <p className="mt-0.5 font-mono font-semibold text-[#0F172A]">
                        {mobileNumber}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                        <CreditCard className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        <span>Payment ID</span>
                      </p>
                      <p className="mt-0.5 font-mono font-semibold text-[#0F172A] break-all">
                        {detail.razorpayPaymentId || '—'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                        <span>District / State</span>
                      </p>
                      <p className="mt-0.5 font-semibold text-[#0F172A]">
                        {detail.customerDistrict}, {detail.customerState}
                      </p>
                    </div>
                    <div className="rounded-xl border border-blue-100 bg-blue-50/50 px-3.5 py-2.5 sm:col-span-2">
                      <p className="text-[11px] font-medium text-slate-500">
                        Mother&apos;s Name
                      </p>
                      <p className="mt-0.5 font-semibold text-[#0F172A]">
                        {mothersNameField?.value || '—'}
                      </p>
                    </div>
                    {otherFormDetails.map((field) => (
                      <div
                        key={field.label}
                        className="rounded-xl border border-blue-100 bg-blue-50/35 px-3.5 py-2.5"
                      >
                        <p className="text-[11px] font-medium text-slate-500">{field.label}</p>
                        <p className="mt-0.5 font-semibold text-[#0F172A] break-all">
                          {field.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Internal Operation Notes */}
                <section className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Internal Operation Notes
                  </h4>
                  <p className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-700">
                    {detail.adminInternalNote || 'No internal notes recorded for this order yet.'}
                  </p>
                </section>

                {/* Uploaded Documents */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Uploaded Documents
                      </h4>
                      <span className="font-mono text-[11px] text-slate-500">
                        ({docs.length > 0 ? docs.length : detail.linkedDocLabels.length})
                      </span>
                    </div>

                    {docs.length > 0 && (
                      <button
                        type="button"
                        disabled={downloadingKey === `all:${detail.id}`}
                        onClick={() =>
                          void handleDownloadAllDocuments(
                            docs,
                            detail.id,
                            detail.customerName
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {downloadingKey === `all:${detail.id}`
                            ? 'Downloading...'
                            : 'Download All'}
                        </span>
                      </button>
                    )}
                  </div>

                  {docs.length > 0 ? (
                    <div className="space-y-2">
                      {docs.map((doc) => {
                        const docSource = getDocumentSourceUrl(doc);
                        const isImg = isImageDocument(doc);
                        const isBusy =
                          downloadingKey === `${detail.id}:${doc.id}` ||
                          downloadingKey === `all:${detail.id}`;

                        return (
                          <div
                            key={doc.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {isImg && docSource ? (
                                <img
                                  src={docSource}
                                  alt={doc.fileName}
                                  className="h-10 w-10 rounded-lg object-cover border border-slate-200 shrink-0"
                                />
                              ) : (
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                                  <FileText className="h-5 w-5" aria-hidden="true" />
                                </span>
                              )}
                              <div className="min-w-0">
                                <p className="font-mono text-xs font-semibold text-[#0F172A] truncate">
                                  {doc.fileName}
                                </p>
                                <p className="text-[11px] text-slate-500 truncate">
                                  {doc.slotLabel.replace(/^Upload\s+/i, '')} · {doc.sizeLabel}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {docSource &&
                                (isImg ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewDocContext({
                                        doc,
                                        orderId: detail.id,
                                        customerName: detail.customerName,
                                      })
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-[#1662D4] hover:bg-blue-100 transition-colors cursor-pointer"
                                  >
                                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>View</span>
                                  </button>
                                ) : (
                                  <a
                                    href={docSource}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-[#1662D4] hover:bg-blue-100 transition-colors"
                                  >
                                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>View</span>
                                  </a>
                                ))}
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void downloadSingleDocument(
                                    doc,
                                    detail.id,
                                    detail.customerName
                                  )
                                }
                                aria-label={`Download ${doc.fileName}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-[#0F172A] hover:border-blue-300 hover:bg-blue-50 hover:text-[#1662D4] disabled:opacity-60 transition-colors cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{isBusy ? '...' : 'Download'}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : detail.linkedDocLabels.length > 0 ? (
                    <div className="space-y-2">
                      {detail.linkedDocLabels.map((label) => (
                        <div
                          key={label}
                          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                            <FileText className="h-4.5 w-4.5" aria-hidden="true" />
                          </span>
                          <span className="font-mono text-xs font-medium text-[#0F172A] truncate">
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center text-xs text-slate-500">
                      No uploaded documents attached to this order.
                    </div>
                  )}
                </section>
              </div>

              {/* Sticky Footer Actions */}
              <div className="border-t border-slate-100 bg-slate-50/80 px-5 py-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-2.5">
                <span className="text-[11px] font-medium text-slate-500">
                  Moves order &amp; updates customer live
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleUnassignedQueueAction(
                        detail.parentOrderId,
                        detail.id,
                        'Processing',
                        true
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1662D4] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#124FAD] transition-colors cursor-pointer"
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Processing</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleUnassignedQueueAction(
                        detail.parentOrderId,
                        detail.id,
                        'Completed',
                        true
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Completed</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleUnassignedQueueAction(
                        detail.parentOrderId,
                        detail.id,
                        'Rejected / Unable to Process',
                        true
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Uploaded Document Image Preview Modal */}
      {previewDocContext && getDocumentSourceUrl(previewDocContext.doc) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewDocContext.doc.fileName}`}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 p-4 backdrop-blur-xs"
          onClick={() => setPreviewDocContext(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-4 shadow-xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div className="min-w-0">
                <p className="font-mono text-xs font-bold text-[#0F172A] truncate">
                  {previewDocContext.doc.fileName}
                </p>
                <p className="text-[11px] text-slate-500">
                  {previewDocContext.doc.slotLabel.replace(/^Upload\s+/i, '')} ·{' '}
                  {previewDocContext.doc.sizeLabel}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={
                    downloadingKey ===
                    `${previewDocContext.orderId}:${previewDocContext.doc.id}`
                  }
                  onClick={() =>
                    void downloadSingleDocument(
                      previewDocContext.doc,
                      previewDocContext.orderId,
                      previewDocContext.customerName
                    )
                  }
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1662D4] px-3 text-xs font-semibold text-white hover:bg-[#124FAD] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDocContext(null)}
                  aria-label="Close document preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center max-h-[70vh]">
              <img
                src={getDocumentSourceUrl(previewDocContext.doc) ?? ''}
                alt={previewDocContext.doc.fileName}
                className="max-h-[68vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Broadcast Notice Modal */}
      {broadcastModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="broadcast-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setBroadcastModalOpen(false)}
        >
          <form
            onSubmit={handleSaveBroadcastNotice}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                  <Megaphone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="broadcast-modal-title" className="text-sm font-bold text-[#0F172A]">
                    Broadcast Customer Notice
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Publish or update a short announcement banner for customers
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBroadcastModalOpen(false)}
                aria-label="Close broadcast notice modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="broadcast-notice-textarea"
                className="block text-xs font-semibold text-slate-700"
              >
                Announcement Message
              </label>
              <textarea
                id="broadcast-notice-textarea"
                rows={3}
                value={broadcastDraft}
                onChange={(e) => setBroadcastDraft(e.target.value)}
                placeholder="e.g., PAN & Passport assistance desk is open today from 9:30 AM – 8:00 PM."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#1662D4] focus:outline-none resize-none"
              />
            </div>

            {broadcastDraft.trim() && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-950">
                <strong className="font-semibold">Preview:</strong> {broadcastDraft.trim()}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              {broadcastNotice ? (
                <button
                  type="button"
                  onClick={() => {
                    setBroadcastDraft('');
                    setBroadcastNotice('');
                    try {
                      window.localStorage.removeItem(BROADCAST_NOTICE_STORAGE_KEY);
                    } catch {
                      // Ignore
                    }
                    setBroadcastModalOpen(false);
                    showAdminToast('Broadcast notice removed.');
                  }}
                  className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                >
                  Clear active notice
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBroadcastModalOpen(false)}
                  className="inline-flex h-9 items-center rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#1662D4] px-4 text-xs font-semibold text-white hover:bg-[#124FAD] transition-colors cursor-pointer"
                >
                  <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Post Notice</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Service Modal */}
      <ServiceEditorModal
        isOpen={serviceModalOpen}
        mode={serviceModalMode}
        initialService={editingService}
        onClose={() => {
          setServiceModalOpen(false);
          setEditingService(null);
        }}
        onSave={async (service, isNew) => {
          await saveServiceItem(service, isNew);
          showAdminToast(
            isNew
              ? `"${service.title.en}" added to Firestore.`
              : `"${service.title.en}" updated in Firestore.`
          );
        }}
      />

      {/* Delete Service Confirmation Dialog */}
      <DeleteServiceDialog
        service={deletingServiceCtx?.service ?? null}
        categoryCode={deletingServiceCtx?.categoryCode ?? ''}
        onCancel={() => setDeletingServiceCtx(null)}
        onConfirm={async (serviceId) => {
          const name = deletingServiceCtx?.service.title.en ?? 'Service';
          await deleteServiceItem(serviceId);
          showAdminToast(`"${name}" deleted from Firestore.`);
        }}
      />

      {/* Subtle Toast Confirmation */}
      {adminToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>{adminToast}</span>
        </div>
      )}
    </AdminLayout>
  );
};

export const AdminDashboardPage: React.FC = () => {
  return (
    <AdminAuthGate>
      {({onLogout}) => <AdminDashboardContent onLogout={onLogout} />}
    </AdminAuthGate>
  );
};
