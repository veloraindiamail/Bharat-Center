import type {SubServiceOption} from './mockCatalogue';
import {MOCK_SERVICE_CATEGORIES} from './mockCatalogue';
import {
  type MockChildServiceOrder,
  type MockParentOrder,
  type OrderStatus,
  type SubmittedFormField,
  type UploadedOrderDocument,
} from './mockPreviewData';

export const ORDERS_STORAGE_KEY = 'bharat_center_orders_v1';
const PENDING_DRAFT_STORAGE_KEY = 'bharat_center_pending_draft_v1';

export interface PendingApplicationDraft {
  service: SubServiceOption;
  categorySlug: string;
  pageTitle: string;
  applicantMobile: string;
  formDetails: SubmittedFormField[];
  uploadedDocuments: UploadedOrderDocument[];
  createdAtIso: string;
}

export interface CreatePaidOrderInput {
  draft?: PendingApplicationDraft | null;
  basketServices: SubServiceOption[];
  applicantMobile: string;
  paymentModeLabel: string;
  paymentProviderShort: string;
  paymentStatus?: 'Paid' | 'Verified Paid' | 'Payment Pending';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  userId?: string;
  customerName?: string;
  customerEmail?: string;
  customerState?: string;
  customerDistrict?: string;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '12 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatOrderTimestamp(date: Date = new Date()): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = date.toLocaleString('en-US', {month: 'short'});
  const year = date.getFullYear();
  const time = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${day} ${month} ${year}, ${time}`;
}

export function formatShortTimelineTimestamp(date: Date = new Date()): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = date.toLocaleString('en-US', {month: 'short'});
  const time = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${day} ${month}, ${time}`;
}

export function formatShortDayMonth(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = date.toLocaleString('en-US', {month: 'short'});
  return `${day} ${month}`;
}

export function addWorkingDays(baseMs: number, daysToAdd: number): Date {
  const d = new Date(baseMs);
  let remaining = Math.max(0, daysToAdd);
  while (remaining > 0) {
    d.setDate(d.getDate() + 1);
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) {
      remaining -= 1;
    }
  }
  return d;
}

export function estimateServiceCompletionDays(categorySlug: string, serviceSlug = ''): number {
  const s = `${categorySlug} ${serviceSlug}`.toLowerCase();
  if (s.includes('passport')) return 12;
  if (s.includes('voter')) return 10;
  if (s.includes('gst')) return 7;
  if (s.includes('pf') || s.includes('epfo')) return 5;
  if (s.includes('pan')) return 7;
  return 7;
}

/**
 * Deduplicates orders strictly by Firestore document ID and unique Order ID,
 * keeping the most recently updated / authoritative Firestore record.
 */
export function dedupeOrders(orders: MockParentOrder[]): MockParentOrder[] {
  const byOrderId = new Map<string, MockParentOrder>();
  const seenDocIds = new Set<string>();

  for (const order of orders) {
    if (!order || !order.id) continue;
    // Skip legacy demo entries with no owner
    if ((order.id === 'ORD-1001' || order.id === 'ORD-1002') && !order.userId && !order.firestoreDocId) {
      continue;
    }
    if (order.firestoreDocId) {
      if (seenDocIds.has(order.firestoreDocId)) continue;
      seenDocIds.add(order.firestoreDocId);
    }

    const existing = byOrderId.get(order.id);
    if (!existing) {
      byOrderId.set(order.id, order);
      continue;
    }

    // Prefer the authoritative Firestore-backed record, then newest updatedAtMs / createdAtMs, then one with Razorpay payment ID
    const existingHasDoc = Boolean(existing.firestoreDocId);
    const nextHasDoc = Boolean(order.firestoreDocId);
    const existingTime = existing.updatedAtMs ?? existing.createdAtMs ?? 0;
    const nextTime = order.updatedAtMs ?? order.createdAtMs ?? 0;

    const shouldReplace =
      (nextHasDoc && !existingHasDoc) ||
      (nextHasDoc === existingHasDoc && nextTime > existingTime) ||
      (nextHasDoc === existingHasDoc &&
        nextTime === existingTime &&
        Boolean(order.razorpayPaymentId) &&
        !existing.razorpayPaymentId);

    if (shouldReplace) {
      byOrderId.set(order.id, order);
    }
  }

  return Array.from(byOrderId.values()).sort(
    (a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0)
  );
}

export function loadOrders(): MockParentOrder[] {
  return [];
}

export function saveOrders(orders: MockParentOrder[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Fallback if localStorage quota is tight: strip inline image data URLs while keeping all order metadata
    try {
      const stripped: MockParentOrder[] = orders.map((parent) => ({
        ...parent,
        children: parent.children.map((child) => ({
          ...child,
          uploadedDocuments: child.uploadedDocuments?.map((doc) => ({
            ...doc,
            previewDataUrl: undefined,
          })),
        })),
      }));
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(stripped));
    } catch {
      // Ignore storage failure in restricted browsing modes
    }
  }
}

export function loadPendingDraft(): PendingApplicationDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PendingApplicationDraft;
  } catch {
    return null;
  }
}

export function savePendingDraft(draft: PendingApplicationDraft | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!draft) {
      window.sessionStorage.removeItem(PENDING_DRAFT_STORAGE_KEY);
      return;
    }
    window.sessionStorage.setItem(PENDING_DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    if (draft) {
      try {
        const lightweight: PendingApplicationDraft = {
          ...draft,
          uploadedDocuments: draft.uploadedDocuments.map((d) => ({
            ...d,
            previewDataUrl: undefined,
          })),
        };
        window.sessionStorage.setItem(PENDING_DRAFT_STORAGE_KEY, JSON.stringify(lightweight));
      } catch {
        // Ignore sessionStorage error
      }
    }
  }
}

function getCategoryCodeForSlug(categorySlug: string): string {
  const found = MOCK_SERVICE_CATEGORIES.find((cat) => cat.slug === categorySlug);
  if (found) return found.code;
  switch (categorySlug) {
    case 'pan-card':
      return 'PAN';
    case 'voter-id':
      return 'VOT';
    case 'passport':
      return 'PASS';
    case 'pf-epfo':
      return 'PF';
    case 'gst':
      return 'GST';
    default:
      return 'SRV';
  }
}

function extractNumericSuffix(id: string): number {
  const match = id.match(/(\d+)$/);
  return match ? parseInt(match[1], 10) : 1000;
}

export function generateNextOrderSequence(existingOrders: MockParentOrder[]): number {
  let maxNum = 1002;
  for (const parent of existingOrders) {
    maxNum = Math.max(maxNum, extractNumericSuffix(parent.id));
    for (const child of parent.children) {
      maxNum = Math.max(maxNum, extractNumericSuffix(child.id));
    }
  }
  return maxNum + 1;
}

export function buildParentOrderFromCheckout(
  existingOrders: MockParentOrder[],
  input: CreatePaidOrderInput
): MockParentOrder {
  const now = new Date();
  const nextSeq = generateNextOrderSequence(existingOrders);
  const parentId = `ORD-${nextSeq}`;
  const createdAt = formatOrderTimestamp(now);
  const timelineStamp = formatShortTimelineTimestamp(now);
  const txnDigits = String(Math.floor(100000 + Math.random() * 900000));
  const providerPrefix = input.paymentProviderShort
    .replace(/[^A-Za-z]/g, '')
    .slice(0, 3)
    .toUpperCase() || 'UPI';

  const servicesToCreate: SubServiceOption[] =
    input.draft ? [input.draft.service] : input.basketServices;

  const cleanMobile = input.applicantMobile.trim() || '+91 98XXXXXX10';

  const children: MockChildServiceOrder[] = servicesToCreate.map((srv, idx) => {
    const code = getCategoryCodeForSlug(srv.categorySlug);
    const childSeq = nextSeq + idx;
    const childId = `${code}-${childSeq}`;
    const isDraftService = input.draft?.service.id === srv.id;

    const uploadedDocs: UploadedOrderDocument[] = isDraftService
      ? input.draft?.uploadedDocuments ?? []
      : [];

    const formDetails: SubmittedFormField[] = isDraftService
      ? input.draft?.formDetails ?? []
      : [{label: 'Applicant Mobile', value: cleanMobile}];

    const linkedDocLabels =
      uploadedDocs.length > 0
        ? uploadedDocs.map((d) => d.fileName)
        : ['Submitted_Application_Record.pdf'];

    const serviceTitle =
      isDraftService && input.draft?.pageTitle
        ? {
            en: input.draft.pageTitle.replace(/\s+Apply$/i, ''),
            hi: srv.title.hi,
          }
        : srv.title;

    const todayShort = formatShortDayMonth(now);
    const estDays = estimateServiceCompletionDays(srv.categorySlug, srv.slug);
    const estTeamDate = formatShortDayMonth(addWorkingDays(now.getTime(), 1));
    const estProcessedDate = formatShortDayMonth(
      addWorkingDays(now.getTime(), Math.max(2, estDays - 1))
    );
    const estFinalDateObj = addWorkingDays(now.getTime(), estDays);
    const estFinalDateShort = formatShortDayMonth(estFinalDateObj);
    const estFinalDateFull = `${String(estFinalDateObj.getDate()).padStart(2, '0')} ${estFinalDateObj.toLocaleString('en-US', {month: 'short'})} ${estFinalDateObj.getFullYear()}`;

    return {
      id: childId,
      parentOrderId: parentId,
      categoryCode: code,
      categorySlug: srv.categorySlug,
      serviceSlug: srv.slug,
      serviceTitle,
      feeSnapshotInr: srv.placeholderAssistanceFeeInr,
      status: 'Pending',
      tracker: {
        documentsUploaded: true,
        detailsCompleted: true,
        paymentCompleted: true,
        teamProcessing: false,
        finalOutputReady: false,
      },
      stepDates: {
        documentsUploaded: todayShort,
        detailsCompleted: todayShort,
        paymentCompleted: todayShort,
        teamProcessing: `Est. ${estTeamDate}`,
        processed: `Est. ${estProcessedDate}`,
        finalOutputReady: `Est. ${estFinalDateShort}`,
      },
      estimatedCompletionDate: estFinalDateFull,
      etaText: {
        en: 'Payment verified · Waiting for team to accept your order',
        hi: 'भुगतान सत्यापित · टीम द्वारा ऑर्डर स्वीकार किए जाने की प्रतीक्षा',
      },
      linkedDocLabels,
      applicantMobile: cleanMobile,
      submittedFormDetails: formDetails,
      uploadedDocuments: uploadedDocs,
      adminHandler: 'unassigned',
      adminInternalNote: `New paid order received via ${input.paymentModeLabel}. Mobile: ${cleanMobile}. Ready for processing.`,
      timeline: [
        {
          id: `ev-${childId}-1`,
          timestamp: timelineStamp,
          title: {
            en: `Payment verified (${input.paymentModeLabel})`,
            hi: `भुगतान सत्यापित (${input.paymentModeLabel})`,
          },
          detail: {
            en: `Order ${childId} created under ${parentId}. Documents & details received and queued for review.`,
            hi: `ऑर्डर ${childId} (${parentId} के तहत) दर्ज हो गया है। दस्तावेज़ व विवरण प्राप्त हुए और समीक्षा हेतु कतार में हैं।`,
          },
          actor: 'system',
        },
      ],
    };
  });

  const totalSnapshotInr = children.reduce((sum, c) => sum + c.feeSnapshotInr, 0);

  return {
    id: parentId,
    userId: input.userId,
    createdAt,
    customerName: input.customerName?.trim() || 'Bharat Center Customer',
    customerEmail: input.customerEmail?.trim() || undefined,
    applicantMobile: cleanMobile,
    customerState: input.customerState?.trim() || 'Uttar Pradesh',
    customerDistrict: input.customerDistrict?.trim() || 'Lucknow',
    totalSnapshotInr,
    paymentProvider: input.paymentModeLabel,
    paymentStatus: input.paymentStatus ?? 'Verified Paid',
    paymentReference: input.razorpayPaymentId || `${providerPrefix}-TXN-${txnDigits}`,
    razorpayOrderId: input.razorpayOrderId,
    razorpayPaymentId: input.razorpayPaymentId,
    receiptRef: `RCPT-${nextSeq}`,
    children,
  };
}

export function applyChildStatusTransition(
  orders: MockParentOrder[],
  parentOrderId: string,
  childOrderId: string,
  nextStatus: OrderStatus
): MockParentOrder[] {
  const now = new Date();
  const timelineStamp = formatShortTimelineTimestamp(now);
  const completedDate = `${String(now.getDate()).padStart(2, '0')} ${now.toLocaleString('en-US', {month: 'short'})} ${now.getFullYear()}`;

  return orders.map((parent) => {
    if (parent.id !== parentOrderId) return parent;
    return {
      ...parent,
      children: parent.children.map((child) => {
        if (child.id !== childOrderId) return child;
        if (child.status === nextStatus) return child;

        const todayShort = formatShortDayMonth(now);
        const estDays = estimateServiceCompletionDays(child.categorySlug, child.serviceSlug);
        const baseMs = parent.createdAtMs ?? now.getTime();
        const estProcessedShort = formatShortDayMonth(
          addWorkingDays(baseMs, Math.max(2, estDays - 1))
        );
        const estFinalDateObj = addWorkingDays(baseMs, estDays);
        const estFinalShort = formatShortDayMonth(estFinalDateObj);
        const estFinalFull = `${String(estFinalDateObj.getDate()).padStart(2, '0')} ${estFinalDateObj.toLocaleString('en-US', {month: 'short'})} ${estFinalDateObj.getFullYear()}`;

        let nextTracker = {...child.tracker};
        let nextStepDates: NonNullable<MockChildServiceOrder['stepDates']> = {
          ...(child.stepDates ?? {}),
          documentsUploaded: child.stepDates?.documentsUploaded ?? todayShort,
          detailsCompleted: child.stepDates?.detailsCompleted ?? todayShort,
          paymentCompleted: child.stepDates?.paymentCompleted ?? todayShort,
        };
        let nextEstimatedCompletionDate = child.estimatedCompletionDate ?? estFinalFull;
        let nextEta = child.etaText;
        let nextOutput = child.finalOutputName;
        let eventTitle = {
          en: `Status updated to ${nextStatus}`,
          hi: `स्थिति अपडेट: ${nextStatus}`,
        };
        let eventDetail = {
          en: `Bharat Center team updated this service order status to ${nextStatus}.`,
          hi: `भारत सेंटर टीम ने इस सेवा की स्थिति ${nextStatus} कर दी है।`,
        };

        if (nextStatus === 'Pending') {
          nextTracker = {
            ...nextTracker,
            teamProcessing: false,
            finalOutputReady: false,
          };
          nextStepDates = {
            ...nextStepDates,
            teamProcessing: `Est. ${formatShortDayMonth(addWorkingDays(now.getTime(), 1))}`,
            processed: `Est. ${estProcessedShort}`,
            finalOutputReady: `Est. ${estFinalShort}`,
          };
          nextEstimatedCompletionDate = estFinalFull;
          nextEta = {
            en: 'Payment verified · Waiting for team to accept your order',
            hi: 'भुगतान सत्यापित · टीम द्वारा ऑर्डर स्वीकार किए जाने की प्रतीक्षा',
          };
        } else if (nextStatus === 'Processing') {
          nextTracker = {
            ...nextTracker,
            teamProcessing: true,
            finalOutputReady: false,
          };
          nextStepDates = {
            ...nextStepDates,
            teamProcessing:
              nextStepDates.teamProcessing && !/^Est\.?/i.test(nextStepDates.teamProcessing)
                ? nextStepDates.teamProcessing
                : todayShort,
            processed: `Est. ${estProcessedShort}`,
            finalOutputReady: `Est. ${estFinalShort}`,
          };
          nextEstimatedCompletionDate = estFinalFull;
          nextEta = {
            en: 'Team assigned · Your application is actively being processed',
            hi: 'टीम नियुक्त · आपके आवेदन पर काम जारी है',
          };
          eventTitle = {
            en: 'Processing started by Bharat Center team',
            hi: 'भारत सेंटर टीम द्वारा प्रोसेसिंग शुरू',
          };
          eventDetail = {
            en: 'Your uploaded documents and application details are actively being processed.',
            hi: 'आपके अपलोड किए गए दस्तावेज़ और विवरण प्रोसेस किए जा रहे हैं।',
          };
        } else if (nextStatus === 'Completed') {
          nextTracker = {
            documentsUploaded: true,
            detailsCompleted: true,
            paymentCompleted: true,
            teamProcessing: true,
            finalOutputReady: true,
          };
          nextStepDates = {
            ...nextStepDates,
            teamProcessing:
              nextStepDates.teamProcessing && !/^Est\.?/i.test(nextStepDates.teamProcessing)
                ? nextStepDates.teamProcessing
                : todayShort,
            processed:
              nextStepDates.processed && !/^Est\.?/i.test(nextStepDates.processed)
                ? nextStepDates.processed
                : todayShort,
            finalOutputReady: todayShort,
          };
          nextEstimatedCompletionDate = completedDate;
          nextEta = {
            en: `Completed on ${completedDate} · Final PDF ready below`,
            hi: `${completedDate} को पूर्ण · अंतिम PDF नीचे डाउनलोड करें`,
          };
          nextOutput = child.finalOutputName ?? `${child.id}-Acknowledgement-Receipt.pdf`;
          eventTitle = {
            en: 'Service completed — Final output ready',
            hi: 'सेवा पूर्ण — अंतिम आउटपुट तैयार है',
          };
          eventDetail = {
            en: 'Your application work is complete. Your acknowledgement / deliverable is ready for download.',
            hi: 'आपका आवेदन कार्य पूरा हो गया है। आपका दस्तावेज़ डाउनलोड के लिए तैयार है।',
          };
        }

        return {
          ...child,
          status: nextStatus,
          tracker: nextTracker,
          stepDates: nextStepDates,
          estimatedCompletionDate: nextEstimatedCompletionDate,
          etaText: nextEta,
          finalOutputName: nextOutput,
          adminHandler: nextStatus === 'Pending' ? child.adminHandler : 'owner',
          timeline: [
            ...child.timeline,
            {
              id: `ev-${child.id}-${Date.now()}`,
              timestamp: timelineStamp,
              title: eventTitle,
              detail: eventDetail,
              actor: 'team',
            },
          ],
        };
      }),
    };
  });
}
