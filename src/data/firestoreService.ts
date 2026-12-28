import {
  Timestamp,
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import {db} from '../firebase';
import {
  MOCK_PARENT_ORDERS,
  type CustomerUserProfile,
  type MockChildServiceOrder,
  type MockParentOrder,
  type OrderStatus,
  type SubmittedFormField,
  type SupportCallbackRequest,
  type UploadedOrderDocument,
} from './mockPreviewData';
import {formatOrderTimestamp} from './orderRepository';
import {fitDocumentsToFirestoreBudget} from '../utils/imageCompression';

export const ORDERS_COLLECTION = 'orders';
export const SUPPORT_REQUESTS_COLLECTION = 'support_requests';
export const USERS_COLLECTION = 'users';

export const DEFAULT_SUPPORT_REQUESTS: SupportCallbackRequest[] = [
  {
    id: 'sup-101',
    customerName: 'Aarav Sharma',
    mobile: '+91 98765 43210',
    orderRef: 'GST-1001',
    serviceLabel: 'GST Registration',
    queryNote: 'Uploaded clearer electricity bill, please confirm if owner NOC format is valid.',
    timeLabel: '12 mins ago',
    resolved: false,
  },
  {
    id: 'sup-102',
    customerName: 'Priya Verma',
    mobile: '+91 97112 88420',
    orderRef: 'PAN-1001',
    serviceLabel: 'PAN Correction / Update',
    queryNote: 'Requested callback regarding Aadhaar OTP verification for name spelling correction.',
    timeLabel: '45 mins ago',
    resolved: false,
  },
  {
    id: 'sup-103',
    customerName: 'Rohan Kulkarni',
    mobile: '+91 98230 51904',
    orderRef: 'PASS-1002',
    serviceLabel: 'Passport Reissue',
    queryNote: 'Needed quick confirmation on revised PSK Pune appointment slot timing.',
    timeLabel: '2 hrs ago',
    resolved: true,
  },
  {
    id: 'sup-104',
    customerName: 'Neha Tiwari',
    mobile: '+91 94501 77231',
    orderRef: 'VOT-1001',
    serviceLabel: 'Voter ID Shifting',
    queryNote: 'Asked about ERO verification timeline and digital EPIC download availability.',
    timeLabel: 'Yesterday',
    resolved: true,
  },
];

/**
 * Strips `undefined` values recursively because Firestore rejects undefined fields.
 */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object' && !(value instanceof Timestamp)) {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        clean[k] = stripUndefined(v);
      }
    }
    return clean as T;
  }
  return value;
}

function formatRelativeOrDate(ms: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} mins ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} hrs ago`;
  return formatOrderTimestamp(new Date(ms));
}

function extractCreatedAt(raw: unknown, fallbackLabel?: string): {label: string; ms: number} {
  if (raw instanceof Timestamp) {
    const d = raw.toDate();
    return {label: fallbackLabel || formatOrderTimestamp(d), ms: d.getTime()};
  }
  if (raw && typeof raw === 'object' && 'seconds' in raw) {
    const seconds = Number((raw as {seconds: number}).seconds);
    if (Number.isFinite(seconds)) {
      const d = new Date(seconds * 1000);
      return {label: fallbackLabel || formatOrderTimestamp(d), ms: d.getTime()};
    }
  }
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return {label: fallbackLabel || formatOrderTimestamp(new Date(raw)), ms: raw};
  }
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = Date.parse(raw);
    return {
      label: fallbackLabel || raw,
      ms: Number.isNaN(parsed) ? Date.now() : parsed,
    };
  }
  return {label: fallbackLabel || formatOrderTimestamp(new Date()), ms: Date.now()};
}

function serializeParentOrderForFirestore(order: MockParentOrder) {
  const primaryChild = order.children[0];
  const budgetedChildren: MockChildServiceOrder[] = order.children.map((child) => ({
    ...child,
    uploadedDocuments: child.uploadedDocuments
      ? fitDocumentsToFirestoreBudget(child.uploadedDocuments)
      : [],
  }));

  const primaryDocs = budgetedChildren[0]?.uploadedDocuments ?? [];

  return stripUndefined({
    // Requested clean top-level Firestore fields
    orderId: order.id,
    childId: primaryChild?.id ?? `${order.id}-1`,
    serviceTitle: primaryChild?.serviceTitle.en ?? 'Service Request',
    category: primaryChild?.categorySlug ?? 'pan-card',
    fee: order.totalSnapshotInr,
    paymentMode: order.paymentProvider,
    status: primaryChild?.status ?? 'Pending',
    applicantDetails: primaryChild?.submittedFormDetails ?? [],
    documents: primaryDocs.map((d) => ({
      id: d.id,
      label: d.slotLabel,
      slotLabel: d.slotLabel,
      fileName: d.fileName,
      sizeLabel: d.sizeLabel,
      mimeType: d.mimeType ?? 'application/octet-stream',
      previewDataUrl: d.previewDataUrl,
    })),
    createdAt: serverTimestamp(),
    createdAtLabel: order.createdAt,
    createdAtMs: order.createdAtMs ?? Date.now(),

    // Full structured parent/children fields for exact UI fidelity across all screens
    userId: order.userId,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    applicantMobile: order.applicantMobile ?? '+91 98XXXXXX10',
    customerState: order.customerState,
    customerDistrict: order.customerDistrict,
    totalSnapshotInr: order.totalSnapshotInr,
    paymentProvider: order.paymentProvider,
    paymentStatus: order.paymentStatus,
    paymentReference: order.paymentReference,
    razorpayOrderId: order.razorpayOrderId,
    razorpayPaymentId: order.razorpayPaymentId,
    receiptRef: order.receiptRef,
    children: budgetedChildren,
  });
}

function deserializeFirestoreOrder(
  docId: string,
  data: Record<string, unknown>
): MockParentOrder {
  const orderId = String(data.orderId || docId);
  const {label: createdAtLabel, ms: createdAtMs} = extractCreatedAt(
    data.createdAt,
    typeof data.createdAtLabel === 'string' ? data.createdAtLabel : undefined
  );

  // If full children array is present, reconstruct directly with top-level status synced
  if (Array.isArray(data.children) && data.children.length > 0) {
    const children = (data.children as MockChildServiceOrder[]).map((child, idx) => {
      const topStatus =
        idx === 0 && typeof data.status === 'string' ? (data.status as OrderStatus) : child.status;
      return {
        ...child,
        parentOrderId: orderId,
        status: topStatus,
      };
    });

    return {
      id: orderId,
      firestoreDocId: docId,
      userId: typeof data.userId === 'string' ? data.userId : undefined,
      createdAt: createdAtLabel,
      createdAtMs,
      customerName: String(data.customerName || 'Aarav Sharma'),
      customerEmail: typeof data.customerEmail === 'string' ? data.customerEmail : undefined,
      applicantMobile:
        typeof data.applicantMobile === 'string' ? data.applicantMobile : undefined,
      customerState: String(data.customerState || 'Uttar Pradesh'),
      customerDistrict: String(data.customerDistrict || 'Lucknow'),
      totalSnapshotInr: Number(data.totalSnapshotInr ?? data.fee ?? 0),
      paymentProvider: String(data.paymentProvider || data.paymentMode || 'UPI'),
      paymentStatus:
        data.paymentStatus === 'Payment Pending'
          ? 'Payment Pending'
          : data.paymentStatus === 'Paid'
            ? 'Paid'
            : 'Verified Paid',
      paymentReference: String(
        data.razorpayPaymentId || data.paymentReference || `FS-${docId.slice(0, 8).toUpperCase()}`
      ),
      razorpayOrderId:
        typeof data.razorpayOrderId === 'string' && data.razorpayOrderId.trim()
          ? data.razorpayOrderId.trim()
          : undefined,
      razorpayPaymentId:
        typeof data.razorpayPaymentId === 'string' && data.razorpayPaymentId.trim()
          ? data.razorpayPaymentId.trim()
          : undefined,
      receiptRef: String(data.receiptRef || `RCPT-${orderId.replace(/\D/g, '') || '1000'}`),
      children,
    };
  }

  // Fallback for minimal Firestore order documents created externally
  const childId = String(data.childId || `SRV-${orderId.replace(/\D/g, '') || '1000'}`);
  const serviceTitleText = String(data.serviceTitle || 'Digital Service Request');
  const categorySlug = String(data.category || 'pan-card');
  const fee = Number(data.fee ?? data.totalSnapshotInr ?? 0);
  const status = (typeof data.status === 'string' ? data.status : 'Pending') as OrderStatus;
  const applicantDetails = Array.isArray(data.applicantDetails)
    ? (data.applicantDetails as SubmittedFormField[])
    : [];
  const rawDocs = Array.isArray(data.documents)
    ? (data.documents as Array<Record<string, unknown>>)
    : [];

  const uploadedDocuments: UploadedOrderDocument[] = rawDocs.map((d, idx) => ({
    id: String(d.id || `doc-${idx}`),
    slotLabel: String(d.slotLabel || d.label || 'Document'),
    fileName: String(d.fileName || `document_${idx + 1}`),
    sizeLabel: String(d.sizeLabel || '—'),
    mimeType: typeof d.mimeType === 'string' ? d.mimeType : undefined,
    previewDataUrl: typeof d.previewDataUrl === 'string' ? d.previewDataUrl : undefined,
  }));

  const mobileFromDetails = applicantDetails.find((f) =>
    f.label.toLowerCase().includes('mobile')
  )?.value;

  return {
    id: orderId,
    firestoreDocId: docId,
    userId: typeof data.userId === 'string' ? data.userId : undefined,
    createdAt: createdAtLabel,
    createdAtMs,
    customerName: String(data.customerName || 'Aarav Sharma'),
    customerEmail: typeof data.customerEmail === 'string' ? data.customerEmail : undefined,
    applicantMobile: String(data.applicantMobile || mobileFromDetails || '+91 98XXXXXX10'),
    customerState: String(data.customerState || 'Uttar Pradesh'),
    customerDistrict: String(data.customerDistrict || 'Lucknow'),
    totalSnapshotInr: fee,
    paymentProvider: String(data.paymentMode || data.paymentProvider || 'UPI'),
    paymentStatus:
      data.paymentStatus === 'Payment Pending'
        ? 'Payment Pending'
        : data.paymentStatus === 'Paid'
          ? 'Paid'
          : 'Verified Paid',
    paymentReference: String(
      data.razorpayPaymentId || data.paymentReference || `FS-${docId.slice(0, 8).toUpperCase()}`
    ),
    razorpayOrderId:
      typeof data.razorpayOrderId === 'string' && data.razorpayOrderId.trim()
        ? data.razorpayOrderId.trim()
        : undefined,
    razorpayPaymentId:
      typeof data.razorpayPaymentId === 'string' && data.razorpayPaymentId.trim()
        ? data.razorpayPaymentId.trim()
        : undefined,
    receiptRef: String(data.receiptRef || `RCPT-${orderId}`),
    children: [
      {
        id: childId,
        parentOrderId: orderId,
        categoryCode: categorySlug.slice(0, 3).toUpperCase(),
        categorySlug,
        serviceSlug: categorySlug,
        serviceTitle: {en: serviceTitleText, hi: serviceTitleText},
        feeSnapshotInr: fee,
        status,
        tracker: {
          documentsUploaded: true,
          detailsCompleted: true,
          paymentCompleted: true,
          teamProcessing: status === 'Processing' || status === 'Completed',
          finalOutputReady: status === 'Completed',
        },
        etaText: {
          en:
            status === 'Completed'
              ? 'Completed & ready for download'
              : status === 'Processing'
                ? 'In progress with Bharat Center specialist team'
                : 'Payment verified · Queued for Bharat Center team review',
          hi:
            status === 'Completed'
              ? 'पूर्ण एवं डाउनलोड हेतु तैयार'
              : 'भारत सेंटर टीम समीक्षा हेतु सक्रिय',
        },
        linkedDocLabels:
          uploadedDocuments.length > 0
            ? uploadedDocuments.map((d) => d.fileName)
            : ['Submitted_Application_Record.pdf'],
        applicantMobile: String(data.applicantMobile || mobileFromDetails || '+91 98XXXXXX10'),
        submittedFormDetails: applicantDetails,
        uploadedDocuments,
        adminHandler: status === 'Pending' ? 'unassigned' : 'owner',
        adminInternalNote: `Live Firestore order synced via ${String(data.paymentMode || 'UPI')}.`,
        timeline: [
          {
            id: `ev-${childId}-1`,
            timestamp: createdAtLabel,
            title: {en: 'Order received & verified', hi: 'ऑर्डर प्राप्त एवं सत्यापित'},
            detail: {en: `Synced live under ${orderId}.`, hi: `${orderId} के तहत लाइव सिंक किया गया।`},
            actor: 'system',
          },
        ],
      },
    ],
  };
}

export function subscribeToFirestoreOrders(
  onOrders: (orders: MockParentOrder[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, ORDERS_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const liveOrders: MockParentOrder[] = snapshot.docs.map((docSnap) =>
        deserializeFirestoreOrder(docSnap.id, docSnap.data() as Record<string, unknown>)
      );

      // Deduplicate by orderId while keeping baseline sample orders below live Firestore orders
      const seenIds = new Set(liveOrders.map((o) => o.id));
      const merged = [
        ...liveOrders,
        ...MOCK_PARENT_ORDERS.filter((mockOrder) => !seenIds.has(mockOrder.id)),
      ];
      onOrders(merged);
    },
    (error) => {
      const code =
        error && typeof error === 'object' && 'code' in error
          ? String((error as {code?: string}).code)
          : '';
      if (code === 'permission-denied') {
        console.info(
          '[Bharat Center] Firestore orders read restricted to Admin; using local cached orders for customer view.'
        );
      } else {
        console.warn('[Bharat Center Firestore] Orders listener error:', error.message);
      }
      onError?.(error);
    }
  );
}

export async function createOrderInFirestore(order: MockParentOrder): Promise<string> {
  const payload = serializeParentOrderForFirestore(order);
  const docRef = await addDoc(collection(db, ORDERS_COLLECTION), payload);
  return docRef.id;
}

export async function updateOrderInFirestore(updatedParent: MockParentOrder): Promise<void> {
  const primaryChild = updatedParent.children[0];
  const budgetedChildren = updatedParent.children.map((child) => ({
    ...child,
    uploadedDocuments: child.uploadedDocuments
      ? fitDocumentsToFirestoreBudget(child.uploadedDocuments)
      : [],
  }));

  if (updatedParent.firestoreDocId) {
    const orderRef = doc(db, ORDERS_COLLECTION, updatedParent.firestoreDocId);
    await updateDoc(
      orderRef,
      stripUndefined({
        status: primaryChild?.status ?? 'Pending',
        children: budgetedChildren,
        updatedAt: serverTimestamp(),
      })
    );
    return;
  }

  // If admin updated a baseline sample order not yet stored in Firestore, persist it under its orderId
  const orderRef = doc(db, ORDERS_COLLECTION, updatedParent.id);
  await setDoc(orderRef, serializeParentOrderForFirestore(updatedParent), {merge: true});
}

export function subscribeToSupportRequests(
  onRequests: (requests: SupportCallbackRequest[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, SUPPORT_REQUESTS_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const liveRequests: SupportCallbackRequest[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data() as Record<string, unknown>;
        const {ms} = extractCreatedAt(data.createdAt);
        const timeLabel =
          typeof data.timeLabel === 'string' && data.timeLabel.trim()
            ? data.timeLabel
            : formatRelativeOrDate(ms);

        return {
          id: String(data.ticketId || docSnap.id),
          firestoreDocId: docSnap.id,
          customerName: String(data.customerName || 'Aarav Sharma'),
          mobile: String(data.mobile || '+91 98XXXXXX10'),
          orderRef: String(data.orderRef || 'General'),
          serviceLabel: String(data.serviceLabel || 'Customer Support'),
          queryNote: String(data.queryNote || ''),
          timeLabel,
          createdAtMs: ms,
          resolved: Boolean(data.resolved),
        };
      });

      const seenIds = new Set(liveRequests.map((r) => r.id));
      const merged = [
        ...liveRequests,
        ...DEFAULT_SUPPORT_REQUESTS.filter((d) => !seenIds.has(d.id)),
      ];
      onRequests(merged);
    },
    (error) => {
      const code =
        error && typeof error === 'object' && 'code' in error
          ? String((error as {code?: string}).code)
          : '';
      if (code === 'permission-denied') {
        console.info(
          '[Bharat Center] Firestore support_requests read restricted to Admin; using local cached requests.'
        );
      } else {
        console.warn('[Bharat Center Firestore] Support requests listener error:', error.message);
      }
      onError?.(error);
    }
  );
}

export async function createSupportRequestInFirestore(input: {
  customerName: string;
  mobile: string;
  orderRef: string;
  serviceLabel: string;
  queryNote: string;
}): Promise<string> {
  const ticketId = `sup-${Date.now().toString().slice(-5)}`;
  const docRef = await addDoc(
    collection(db, SUPPORT_REQUESTS_COLLECTION),
    stripUndefined({
      ticketId,
      customerName: input.customerName,
      mobile: input.mobile,
      orderRef: input.orderRef || 'General',
      serviceLabel: input.serviceLabel,
      queryNote: input.queryNote,
      resolved: false,
      createdAt: serverTimestamp(),
    })
  );
  return docRef.id;
}

export async function updateSupportRequestResolvedInFirestore(
  ticket: SupportCallbackRequest,
  nextResolved: boolean
): Promise<void> {
  if (ticket.firestoreDocId) {
    const ref = doc(db, SUPPORT_REQUESTS_COLLECTION, ticket.firestoreDocId);
    await updateDoc(ref, {
      resolved: nextResolved,
      updatedAt: serverTimestamp(),
    });
    return;
  }

  // Persist default sample ticket toggle into Firestore so it syncs across devices
  const ref = doc(db, SUPPORT_REQUESTS_COLLECTION, ticket.id);
  await setDoc(
    ref,
    stripUndefined({
      ticketId: ticket.id,
      customerName: ticket.customerName,
      mobile: ticket.mobile,
      orderRef: ticket.orderRef,
      serviceLabel: ticket.serviceLabel,
      queryNote: ticket.queryNote,
      timeLabel: ticket.timeLabel,
      resolved: nextResolved,
      createdAt: serverTimestamp(),
    }),
    {merge: true}
  );
}

function deserializeFirestoreUser(
  docId: string,
  data: Record<string, unknown>
): CustomerUserProfile {
  const {label: createdAtLabel, ms: createdAtMs} = extractCreatedAt(
    data.createdAt,
    typeof data.createdAtLabel === 'string' ? data.createdAtLabel : undefined
  );
  return {
    uid: String(data.uid || docId),
    fullName: String(data.fullName || data.displayName || 'Bharat Center Customer'),
    mobile: typeof data.mobile === 'string' ? data.mobile : '',
    email: typeof data.email === 'string' && data.email.trim() ? data.email : undefined,
    photoURL: typeof data.photoURL === 'string' && data.photoURL.trim() ? data.photoURL : undefined,
    state: typeof data.state === 'string' ? data.state : '',
    district: typeof data.district === 'string' ? data.district : '',
    whatsappOptIn: Boolean(data.whatsappOptIn),
    authProvider: data.authProvider === 'google' ? 'google' : 'mobile',
    createdAtLabel,
    createdAtMs,
  };
}

export async function getUserProfileFromFirestore(
  uid: string
): Promise<CustomerUserProfile | null> {
  try {
    const snap = await getDoc(doc(db, USERS_COLLECTION, uid));
    if (!snap.exists()) return null;
    return deserializeFirestoreUser(snap.id, snap.data() as Record<string, unknown>);
  } catch (err) {
    console.warn('[Bharat Center Firestore] Failed to read user profile:', err);
    return null;
  }
}

export async function saveUserProfileToFirestore(
  uid: string,
  profile: Partial<CustomerUserProfile>,
  isNewUser = false
): Promise<void> {
  const userRef = doc(db, USERS_COLLECTION, uid);
  const payload: Record<string, unknown> = {
    uid,
    ...profile,
    updatedAt: serverTimestamp(),
  };
  if (isNewUser) {
    payload.createdAt = serverTimestamp();
    payload.createdAtLabel = profile.createdAtLabel || formatOrderTimestamp(new Date());
    payload.createdAtMs = profile.createdAtMs || Date.now();
  }
  await setDoc(userRef, stripUndefined(payload), {merge: true});
}

export function subscribeToFirestoreUsers(
  onUsers: (users: CustomerUserProfile[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, USERS_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const users = snapshot.docs.map((docSnap) =>
        deserializeFirestoreUser(docSnap.id, docSnap.data() as Record<string, unknown>)
      );
      onUsers(users);
    },
    (error) => {
      const code =
        error && typeof error === 'object' && 'code' in error
          ? String((error as {code?: string}).code)
          : '';
      if (code === 'permission-denied') {
        console.info(
          '[Bharat Center] Firestore users list read restricted to Admin.'
        );
      } else {
        console.warn('[Bharat Center Firestore] Users listener error:', error.message);
      }
      onError?.(error);
    }
  );
}
