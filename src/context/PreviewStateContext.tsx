import React, {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {onAuthStateChanged, signOut, type User} from 'firebase/auth';
import {auth} from '../firebase';
import {
  ADMIN_LOGIN_TIME_KEY,
  checkAdminSessionOnInitialLoad,
  isAuthorizedAdmin,
} from '../components/AdminAuthGate';
import type {ServiceCategory, SubServiceOption} from '../data/mockCatalogue';
import {
  type CustomerUserProfile,
  type MockNotification,
  type MockParentOrder,
  type MockSavedDocument,
  type OrderStatus,
  type SupportCallbackRequest,
} from '../data/mockPreviewData';
import {
  ORDERS_STORAGE_KEY,
  applyChildStatusTransition,
  buildParentOrderFromCheckout,
  formatOrderTimestamp,
  formatShortTimelineTimestamp,
  loadOrders,
  loadPendingDraft,
  saveOrders,
  savePendingDraft,
  type CreatePaidOrderInput,
  type PendingApplicationDraft,
} from '../data/orderRepository';
import {
  DEFAULT_SUPPORT_REQUESTS,
  buildServiceCategoriesFromList,
  createNotificationInFirestore,
  createOrderInFirestore,
  createServiceInFirestore,
  createSupportRequestInFirestore,
  deleteServiceInFirestore,
  getDefaultFlatServices,
  getUserProfileFromFirestore,
  markAllNotificationsReadInFirestore,
  markNotificationReadInFirestore,
  saveUserProfileToFirestore,
  seedServicesIfEmpty,
  subscribeToCustomerOrders,
  subscribeToFirestoreOrders,
  subscribeToFirestoreServices,
  subscribeToFirestoreUsers,
  subscribeToSupportRequests,
  subscribeToUserNotifications,
  updateOrderInFirestore,
  updateServiceInFirestore,
  updateSupportRequestResolvedInFirestore,
} from '../data/firestoreService';

const SUPPORT_CACHE_KEY = 'bharat_center_support_requests_v1';
const SERVICES_CACHE_KEY = 'bharat_center_services_v1';
const NOTIFICATIONS_CACHE_KEY = 'bharat_center_notifications_v1';
const PENDING_SERVICE_STORAGE_KEY = 'bharat_center_pending_service_v1';
const RETURN_PAGE_STORAGE_KEY = 'bharat_center_return_page_v1';
const CUSTOMER_PROFILE_CACHE_KEY = 'bharat_center_customer_profile_v1';

export interface PendingServiceToApply {
  categorySlug: string;
  serviceSlug: string;
  serviceName: string;
  applyPath: string;
}

function loadReturnPage(): string {
  if (typeof window === 'undefined') return '/';
  try {
    const raw = window.sessionStorage.getItem(RETURN_PAGE_STORAGE_KEY);
    if (!raw || !raw.startsWith('/')) return '/';
    return raw;
  } catch {
    return '/';
  }
}

function saveReturnPage(path: string): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = path && path.startsWith('/') ? path : '/';
    window.sessionStorage.setItem(RETURN_PAGE_STORAGE_KEY, clean);
  } catch {
    // Ignore storage errors
  }
}

function loadPendingServiceToApply(): PendingServiceToApply | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_SERVICE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingServiceToApply;
    if (parsed && parsed.applyPath && parsed.serviceName) return parsed;
    return null;
  } catch {
    return null;
  }
}

function savePendingServiceToApply(pending: PendingServiceToApply | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!pending) {
      window.sessionStorage.removeItem(PENDING_SERVICE_STORAGE_KEY);
      return;
    }
    window.sessionStorage.setItem(PENDING_SERVICE_STORAGE_KEY, JSON.stringify(pending));
  } catch {
    // Ignore storage errors
  }
}

function loadCachedCustomerProfile(uid: string): CustomerUserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CUSTOMER_PROFILE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CustomerUserProfile;
    if (parsed && parsed.uid === uid) return parsed;
    return null;
  } catch {
    return null;
  }
}

function saveCachedCustomerProfile(profile: CustomerUserProfile | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!profile) {
      window.localStorage.removeItem(CUSTOMER_PROFILE_CACHE_KEY);
      return;
    }
    window.localStorage.setItem(CUSTOMER_PROFILE_CACHE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
}

function loadCachedSupportRequests(): SupportCallbackRequest[] {
  if (typeof window === 'undefined') return DEFAULT_SUPPORT_REQUESTS;
  try {
    const raw = window.localStorage.getItem(SUPPORT_CACHE_KEY);
    if (!raw) return DEFAULT_SUPPORT_REQUESTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as SupportCallbackRequest[];
    }
    return DEFAULT_SUPPORT_REQUESTS;
  } catch {
    return DEFAULT_SUPPORT_REQUESTS;
  }
}

function saveCachedSupportRequests(items: SupportCallbackRequest[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SUPPORT_CACHE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function loadCachedServices(): SubServiceOption[] {
  if (typeof window === 'undefined') return getDefaultFlatServices();
  try {
    const raw = window.localStorage.getItem(SERVICES_CACHE_KEY);
    if (!raw) return getDefaultFlatServices();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as SubServiceOption[];
    }
    return getDefaultFlatServices();
  } catch {
    return getDefaultFlatServices();
  }
}

function saveCachedServices(items: SubServiceOption[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SERVICES_CACHE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function loadCachedNotificationsForUser(uid: string): MockNotification[] {
  if (typeof window === 'undefined' || !uid) return [];
  try {
    const raw = window.localStorage.getItem(NOTIFICATIONS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return (parsed as MockNotification[])
        .filter((n) => n && n.userId === uid)
        .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
    }
    return [];
  } catch {
    return [];
  }
}

function saveCachedNotificationsForUser(uid: string, items: MockNotification[]): void {
  if (typeof window === 'undefined' || !uid) return;
  try {
    const raw = window.localStorage.getItem(NOTIFICATIONS_CACHE_KEY);
    const existing: MockNotification[] = raw ? (JSON.parse(raw) as MockNotification[]) : [];
    const others = Array.isArray(existing) ? existing.filter((n) => n && n.userId !== uid) : [];
    const scoped = items.map((n) => ({...n, userId: uid}));
    window.localStorage.setItem(NOTIFICATIONS_CACHE_KEY, JSON.stringify([...scoped, ...others]));
  } catch {
    // Ignore storage quota errors
  }
}

function appendCachedNotificationForUser(uid: string, notif: MockNotification): void {
  if (!uid) return;
  const current = loadCachedNotificationsForUser(uid);
  const next = [{...notif, userId: uid}, ...current.filter((n) => n.id !== notif.id)];
  saveCachedNotificationsForUser(uid, next);
}

function extractDocumentsFromOrders(ordersList: MockParentOrder[]): MockSavedDocument[] {
  return ordersList.flatMap((order) =>
    order.children.flatMap((child) =>
      (child.uploadedDocuments ?? []).map((doc) => ({
        id: `doc-${child.id}-${doc.id}`,
        label: doc.fileName,
        type: doc.slotLabel.replace(/^Upload\s+/i, ''),
        mime: doc.mimeType ?? 'application/octet-stream',
        sizeLabel: doc.sizeLabel,
        uploadedAt: order.createdAt.split(',')[0] ?? 'Today',
        linkedOrderIds: [child.id],
      }))
    )
  );
}

function isSyntheticMobileEmail(email?: string | null): boolean {
  if (!email) return true;
  const lower = email.toLowerCase();
  return lower.endsWith('@bharatcenter.in') || lower.endsWith('@mobile.bharatcenter.in');
}

export function isCustomerProfileComplete(
  user: User | null,
  _profile: CustomerUserProfile | null
): boolean {
  return Boolean(user);
}

interface PreviewStateContextValue {
  authUser: User | null;
  authInitialized: boolean;
  customerProfile: CustomerUserProfile | null;
  profileLoading: boolean;
  isProfileComplete: boolean;
  saveCustomerProfile: (
    input: Omit<CustomerUserProfile, 'uid'>,
    isNewUser?: boolean,
    explicitUser?: User | null
  ) => Promise<CustomerUserProfile | null>;
  syncCustomerProfile: (user: User) => Promise<CustomerUserProfile | null>;
  logoutCustomer: () => Promise<void>;
  pendingServiceToApply: PendingServiceToApply | null;
  setPendingServiceToApply: (pending: PendingServiceToApply | null) => void;
  returnPage: string;
  setReturnPage: (path: string) => void;
  registeredUsers: CustomerUserProfile[];
  allServices: SubServiceOption[];
  services: SubServiceOption[];
  allServiceCategories: ServiceCategory[];
  serviceCategories: ServiceCategory[];
  servicesLoading: boolean;
  saveServiceItem: (service: SubServiceOption, isNew: boolean) => Promise<void>;
  deleteServiceItem: (serviceId: string) => Promise<void>;
  orders: MockParentOrder[];
  placePaidOrder: (input: Omit<CreatePaidOrderInput, 'basketServices'>) => MockParentOrder;
  updateChildOrderStatus: (
    parentOrderId: string,
    childOrderId: string,
    nextStatus: OrderStatus
  ) => void;
  refreshOrdersFromStorage: () => void;
  supportRequests: SupportCallbackRequest[];
  submitSupportRequest: (input: {
    customerName?: string;
    mobile?: string;
    orderRef: string;
    serviceLabel: string;
    queryNote: string;
  }) => void;
  toggleSupportRequestResolved: (ticketId: string) => void;
  firestoreNotice: string | null;
  clearFirestoreNotice: () => void;
  pendingApplicationDraft: PendingApplicationDraft | null;
  setPendingApplicationDraft: (draft: PendingApplicationDraft | null) => void;
  basket: SubServiceOption[];
  addToBasket: (service: SubServiceOption) => void;
  removeFromBasket: (serviceId: string) => void;
  clearBasket: () => void;
  isInBasket: (serviceId: string) => boolean;
  notifications: MockNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  documents: MockSavedDocument[];
  renameDocument: (id: string, nextLabel: string) => void;
  deleteDocumentPreview: (id: string) => void;
  whatsappConsent: boolean;
  setWhatsappConsent: (value: boolean) => void;
  pushEnabled: boolean;
  setPushEnabled: (value: boolean) => void;
}

const PreviewStateContext = createContext<PreviewStateContextValue | null>(null);

export const PreviewStateProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [authUser, setAuthUser] = useState<User | null>(() => auth.currentUser);
  const [authInitialized, setAuthInitialized] = useState<boolean>(false);
  const [customerProfile, setCustomerProfile] = useState<CustomerUserProfile | null>(() =>
    auth.currentUser ? loadCachedCustomerProfile(auth.currentUser.uid) : null
  );
  const [profileLoading, setProfileLoading] = useState<boolean>(false);
  const [pendingServiceToApply, setPendingServiceState] = useState<PendingServiceToApply | null>(
    () => loadPendingServiceToApply()
  );
  const [returnPage, setReturnPageState] = useState<string>(() => loadReturnPage());
  const [registeredUsers, setRegisteredUsers] = useState<CustomerUserProfile[]>([]);
  const [allServices, setAllServices] = useState<SubServiceOption[]>(() => loadCachedServices());
  const [servicesLoading, setServicesLoading] = useState<boolean>(true);

  const [orders, setOrders] = useState<MockParentOrder[]>([]);
  const [supportRequests, setSupportRequests] = useState<SupportCallbackRequest[]>(() =>
    loadCachedSupportRequests()
  );
  const [firestoreNotice, setFirestoreNotice] = useState<string | null>(null);
  const [pendingApplicationDraft, setPendingDraftState] = useState<PendingApplicationDraft | null>(
    () => loadPendingDraft()
  );
  const [basket, setBasket] = useState<SubServiceOption[]>([]);
  const [notifications, setNotifications] = useState<MockNotification[]>([]);
  const [documents, setDocuments] = useState<MockSavedDocument[]>([]);
  // Strictly unchecked by default per Addendum A5
  const [whatsappConsent, setWhatsappConsent] = useState<boolean>(false);
  const [pushEnabled, setPushEnabled] = useState<boolean>(false);

  const ordersRef = useRef<MockParentOrder[]>(orders);
  ordersRef.current = orders;

  const supportRequestsRef = useRef<SupportCallbackRequest[]>(supportRequests);
  supportRequestsRef.current = supportRequests;

  const authUserRef = useRef<User | null>(authUser);
  authUserRef.current = authUser;

  const customerProfileRef = useRef<CustomerUserProfile | null>(customerProfile);
  customerProfileRef.current = customerProfile;

  const clearFirestoreNotice = useCallback(() => setFirestoreNotice(null), []);

  const setPendingServiceToApply = useCallback((pending: PendingServiceToApply | null) => {
    setPendingServiceState(pending);
    savePendingServiceToApply(pending);
  }, []);

  const setReturnPage = useCallback((path: string) => {
    const clean = path && path.startsWith('/') ? path : '/';
    setReturnPageState(clean);
    saveReturnPage(clean);
  }, []);

  const reportFirestoreError = useCallback((action: string, error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[Bharat Center Firestore] ${action} failed:`, message);
    // Only surface sync toast to authenticated Admin sessions; keep customer flow silent and smooth
    if (isAuthorizedAdmin(authUserRef.current)) {
      setFirestoreNotice(
        `Cloud sync notice (${action}): Saved locally; check Firestore security rules if cloud sync is blocked.`
      );
    }
  }, []);

  const syncCustomerProfile = useCallback(async (user: User): Promise<CustomerUserProfile | null> => {
    setAuthUser(user);
    setProfileLoading(true);
    try {
      const cached = loadCachedCustomerProfile(user.uid);
      if (cached) {
        setCustomerProfile(cached);
        setWhatsappConsent(cached.whatsappOptIn);
      }

      const remote = await getUserProfileFromFirestore(user.uid);
      if (remote) {
        setCustomerProfile(remote);
        saveCachedCustomerProfile(remote);
        setWhatsappConsent(remote.whatsappOptIn);
        return remote;
      }

      if (cached) {
        return cached;
      }

      // If Firestore read is restricted on a new browser, hydrate known details from Firebase Auth
      // so both mobile-registered and Google-authenticated users proceed seamlessly.
      if (user.email && isSyntheticMobileEmail(user.email)) {
        const extractedMobile = user.email.split('@')[0]?.replace(/\D/g, '').slice(-10) ?? '';
        if (extractedMobile.length === 10) {
          const fallbackMobileProfile: CustomerUserProfile = {
            uid: user.uid,
            fullName: user.displayName || 'Bharat Center User',
            mobile: extractedMobile,
            state: '',
            district: '',
            whatsappOptIn: false,
            authProvider: 'mobile',
          };
          setCustomerProfile(fallbackMobileProfile);
          saveCachedCustomerProfile(fallbackMobileProfile);
          return fallbackMobileProfile;
        }
      } else {
        const fallbackGoogleProfile: CustomerUserProfile = {
          uid: user.uid,
          fullName: user.displayName || 'Bharat Center User',
          mobile: '',
          email: user.email || '',
          photoURL: user.photoURL || '',
          state: '',
          district: '',
          whatsappOptIn: false,
          authProvider: 'google',
        };
        setCustomerProfile(fallbackGoogleProfile);
        saveCachedCustomerProfile(fallbackGoogleProfile);
        return fallbackGoogleProfile;
      }

      return null;
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const saveCustomerProfile = useCallback(
    async (
      input: Omit<CustomerUserProfile, 'uid'>,
      isNewUser = false,
      explicitUser?: User | null
    ): Promise<CustomerUserProfile | null> => {
      const targetUser = explicitUser ?? auth.currentUser ?? authUserRef.current;
      if (!targetUser) return null;

      setAuthUser(targetUser);

      const existing = customerProfileRef.current;
      const nowLabel = existing?.createdAtLabel || formatOrderTimestamp(new Date());
      const nowMs = existing?.createdAtMs || Date.now();

      const realEmail =
        input.email?.trim() && !isSyntheticMobileEmail(input.email)
          ? input.email.trim()
          : targetUser.email && !isSyntheticMobileEmail(targetUser.email)
            ? targetUser.email
            : undefined;

      const mergedProfile: CustomerUserProfile = {
        uid: targetUser.uid,
        fullName: input.fullName.trim() || targetUser.displayName || 'Bharat Center Customer',
        mobile: input.mobile.trim(),
        email: realEmail,
        photoURL: input.photoURL || targetUser.photoURL || undefined,
        state: input.state.trim(),
        district: input.district.trim(),
        whatsappOptIn: Boolean(input.whatsappOptIn),
        authProvider: input.authProvider,
        createdAtLabel: input.createdAtLabel || nowLabel,
        createdAtMs: input.createdAtMs || nowMs,
      };

      setCustomerProfile(mergedProfile);
      saveCachedCustomerProfile(mergedProfile);
      setWhatsappConsent(mergedProfile.whatsappOptIn);

      try {
        await saveUserProfileToFirestore(targetUser.uid, mergedProfile, isNewUser);
      } catch (err) {
        console.warn('[Bharat Center Firestore] User profile write notice:', err);
      }

      return mergedProfile;
    },
    []
  );

  const logoutCustomer = useCallback(async () => {
    try {
      if (isAuthorizedAdmin(auth.currentUser)) {
        try {
          window.localStorage.removeItem(ADMIN_LOGIN_TIME_KEY);
        } catch {
          // Ignore storage error
        }
      }
      await signOut(auth);
      setAuthUser(null);
      setCustomerProfile(null);
      setOrders([]);
      setNotifications([]);
      setDocuments([]);
      saveCachedCustomerProfile(null);
    } catch (err) {
      console.warn('[Bharat Center Auth] Customer logout error:', err);
    }
  }, []);

  // Track Firebase Auth session & run the one-time 24-hour check ONLY for authorized admin on initial app load
  useEffect(() => {
    let active = true;
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      const expiredOnOpen = await checkAdminSessionOnInitialLoad(currentUser);
      if (!active) return;

      if (expiredOnOpen || !currentUser) {
        setAuthUser(null);
        setCustomerProfile(null);
        setAuthInitialized(true);
        return;
      }

      setAuthUser(currentUser);
      setAuthInitialized(true);

      if (!isAuthorizedAdmin(currentUser)) {
        void syncCustomerProfile(currentUser);
      }
    });
    return () => {
      active = false;
      unsubscribeAuth();
    };
  }, [syncCustomerProfile]);

  // Real-time Firestore listeners strictly scoped by auth state:
  // - Guest (no authUser): zero orders, zero notifications, zero documents.
  // - Customer: only orders & notifications where userId == authUser.uid.
  // - Admin: all real Firestore orders, users, and support requests.
  useEffect(() => {
    const unsubscribeServices = subscribeToFirestoreServices(
      (liveServices, isEmpty) => {
        if (isEmpty) {
          void seedServicesIfEmpty();
          setServicesLoading(false);
          return;
        }
        setAllServices(liveServices);
        saveCachedServices(liveServices);
        setServicesLoading(false);
      },
      () => {
        setAllServices((prev) => (prev.length > 0 ? prev : loadCachedServices()));
        setServicesLoading(false);
      }
    );

    if (!authUser) {
      setOrders([]);
      setNotifications([]);
      setDocuments([]);
      setRegisteredUsers([]);
      return () => {
        unsubscribeServices();
      };
    }

    const isAdmin = isAuthorizedAdmin(authUser);

    if (isAdmin) {
      setNotifications([]);
      const unsubscribeOrders = subscribeToFirestoreOrders(
        (liveOrders) => {
          setOrders(liveOrders);
          saveOrders(liveOrders);
        },
        () => {
          setOrders((prev) => (prev.length > 0 ? prev : loadOrders()));
        }
      );

      const unsubscribeSupport = subscribeToSupportRequests(
        (liveRequests) => {
          setSupportRequests(liveRequests);
          saveCachedSupportRequests(liveRequests);
        },
        () => {
          setSupportRequests((prev) => (prev.length > 0 ? prev : loadCachedSupportRequests()));
        }
      );

      const unsubscribeUsers = subscribeToFirestoreUsers(
        (liveUsers) => {
          setRegisteredUsers(liveUsers);
        },
        () => {
          // Silently ignore permission errors if rules haven't been updated yet
        }
      );

      return () => {
        unsubscribeServices();
        unsubscribeOrders();
        unsubscribeSupport();
        unsubscribeUsers();
      };
    }

    // Logged-in Customer: strictly scope orders, documents, and notifications to authUser.uid
    const uid = authUser.uid;
    setRegisteredUsers([]);

    const unsubscribeCustomerOrders = subscribeToCustomerOrders(
      uid,
      (liveOrders) => {
        setOrders(liveOrders);
        setDocuments(extractDocumentsFromOrders(liveOrders));
        // Preserve other users' local cache entries if any, updating this user's orders cleanly
        const otherCached = loadOrders().filter((o) => o.userId && o.userId !== uid);
        saveOrders([...liveOrders, ...otherCached]);
      },
      () => {
        const userCached = loadOrders().filter((o) => o.userId === uid);
        setOrders(userCached);
        setDocuments(extractDocumentsFromOrders(userCached));
      }
    );

    const unsubscribeNotifications = subscribeToUserNotifications(
      uid,
      (liveNotifications) => {
        setNotifications(liveNotifications);
        saveCachedNotificationsForUser(uid, liveNotifications);
      },
      () => {
        setNotifications(loadCachedNotificationsForUser(uid));
      }
    );

    return () => {
      unsubscribeServices();
      unsubscribeCustomerOrders();
      unsubscribeNotifications();
    };
  }, [authUser]);

  const saveServiceItem = useCallback(async (service: SubServiceOption, isNew: boolean) => {
    if (isNew) {
      await createServiceInFirestore(service);
    } else {
      await updateServiceInFirestore(service);
    }
    setAllServices((prev) => {
      const exists = prev.some((item) => item.id === service.id);
      const next = exists
        ? prev.map((item) => (item.id === service.id ? service : item))
        : [...prev, service];
      saveCachedServices(next);
      return next;
    });
  }, []);

  const deleteServiceItem = useCallback(async (serviceId: string) => {
    await deleteServiceInFirestore(serviceId);
    setAllServices((prev) => {
      const next = prev.filter((item) => item.id !== serviceId);
      saveCachedServices(next);
      return next;
    });
  }, []);

  const services = useMemo(
    () => allServices.filter((s) => s.active !== false),
    [allServices]
  );

  const allServiceCategories = useMemo(
    () => buildServiceCategoriesFromList(allServices, {activeOnly: false}),
    [allServices]
  );

  const serviceCategories = useMemo(
    () => buildServiceCategoriesFromList(allServices, {activeOnly: true}),
    [allServices]
  );

  const refreshOrdersFromStorage = useCallback(() => {
    const currentUser = authUserRef.current;
    if (!currentUser) {
      setOrders([]);
      setDocuments([]);
      return;
    }
    if (isAuthorizedAdmin(currentUser)) {
      setOrders(loadOrders());
      return;
    }
    const scoped = loadOrders().filter((o) => o.userId === currentUser.uid);
    setOrders(scoped);
    setDocuments(extractDocumentsFromOrders(scoped));
  }, []);

  // Cross-tab fallback sync strictly scoped to the active user
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === ORDERS_STORAGE_KEY) {
        refreshOrdersFromStorage();
      } else if (e.key === NOTIFICATIONS_CACHE_KEY) {
        const currentUser = authUserRef.current;
        if (currentUser && !isAuthorizedAdmin(currentUser)) {
          setNotifications(loadCachedNotificationsForUser(currentUser.uid));
        }
      } else if (e.key === SUPPORT_CACHE_KEY) {
        setSupportRequests(loadCachedSupportRequests());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [refreshOrdersFromStorage]);

  const setPendingApplicationDraft = useCallback((draft: PendingApplicationDraft | null) => {
    setPendingDraftState(draft);
    savePendingDraft(draft);
  }, []);

  const placePaidOrder = useCallback(
    (input: Omit<CreatePaidOrderInput, 'basketServices'>): MockParentOrder => {
      const currentOrders = ordersRef.current;
      const activeUser = auth.currentUser ?? authUserRef.current;
      const activeProfile = customerProfileRef.current;

      const resolvedMobile =
        input.applicantMobile?.trim() || activeProfile?.mobile || '+91 98XXXXXX10';
      const resolvedName =
        input.customerName?.trim() ||
        activeProfile?.fullName ||
        activeUser?.displayName ||
        'Bharat Center Customer';
      const resolvedEmail =
        input.customerEmail?.trim() ||
        (activeProfile?.email && !isSyntheticMobileEmail(activeProfile.email)
          ? activeProfile.email
          : undefined) ||
        (activeUser?.email && !isSyntheticMobileEmail(activeUser.email)
          ? activeUser.email
          : undefined);

      const newOrder: MockParentOrder = {
        ...buildParentOrderFromCheckout(currentOrders, {
          ...input,
          applicantMobile: resolvedMobile,
          userId: input.userId ?? activeUser?.uid,
          customerName: resolvedName,
          customerEmail: resolvedEmail,
          customerState: input.customerState ?? activeProfile?.state ?? 'Uttar Pradesh',
          customerDistrict: input.customerDistrict ?? activeProfile?.district ?? 'Lucknow',
          basketServices: basket,
        }),
        createdAtMs: Date.now(),
      };

      // Optimistic local state update so receipt & My Orders respond immediately
      const updatedOrders = [newOrder, ...currentOrders];
      setOrders(updatedOrders);
      const otherCachedOrders = loadOrders().filter(
        (o) => o.id !== newOrder.id && (!activeUser?.uid || o.userId !== activeUser.uid)
      );
      saveOrders([newOrder, ...updatedOrders.filter((o) => o.id !== newOrder.id && o.userId === activeUser?.uid), ...otherCachedOrders]);

      // Persist live to Cloud Firestore `orders` collection
      void createOrderInFirestore(newOrder)
        .then((firestoreDocId) => {
          setOrders((prev) => {
            const attached = prev.map((o) =>
              o.id === newOrder.id ? {...o, firestoreDocId} : o
            );
            const otherStored = loadOrders().filter(
              (o) => o.id !== newOrder.id && (!activeUser?.uid || o.userId !== activeUser.uid)
            );
            saveOrders([
              ...attached.filter((o) => !activeUser?.uid || o.userId === activeUser.uid),
              ...otherStored,
            ]);
            return attached;
          });
        })
        .catch((err) => {
          reportFirestoreError('saving order', err);
        });

      // Add uploaded docs to the customer's Documents Vault for visibility
      const newlyUploadedDocs: MockSavedDocument[] = newOrder.children.flatMap((child) =>
        (child.uploadedDocuments ?? []).map((doc) => ({
          id: `doc-${child.id}-${doc.id}`,
          label: doc.fileName,
          type: doc.slotLabel.replace(/^Upload\s+/i, ''),
          mime: doc.mimeType ?? 'application/octet-stream',
          sizeLabel: doc.sizeLabel,
          uploadedAt: newOrder.createdAt.split(',')[0] ?? 'Today',
          linkedOrderIds: [child.id],
        }))
      );
      if (newlyUploadedDocs.length > 0) {
        setDocuments((prev) => [...newlyUploadedDocs, ...prev]);
      }

      // Push live confirmation notification
      const firstChild = newOrder.children[0];
      const serviceSummary =
        newOrder.children.length === 1
          ? firstChild.serviceTitle.en
          : `${newOrder.children.length} services`;

      const paymentNotif: MockNotification = {
        id: `notif-pay-${newOrder.id}`,
        userId: newOrder.userId,
        createdAtMs: Date.now(),
        type: 'payment',
        title: {
          en: `Payment Verified · ${newOrder.id}`,
          hi: `भुगतान सत्यापित · ${newOrder.id}`,
        },
        body: {
          en: `₹${newOrder.totalSnapshotInr} received via ${newOrder.paymentProvider} for ${serviceSummary}. Our team will begin processing shortly.`,
          hi: `${serviceSummary} के लिए ${newOrder.paymentProvider} से ₹${newOrder.totalSnapshotInr} प्राप्त हुए। हमारी टीम जल्द कार्य शुरू करेगी।`,
        },
        timestamp: formatShortTimelineTimestamp(),
        orderLink: firstChild ? `/orders/${newOrder.id}/service/${firstChild.id}` : `/orders/${newOrder.id}`,
        read: false,
      };
      if (newOrder.userId) {
        appendCachedNotificationForUser(newOrder.userId, paymentNotif);
        setNotifications((prev) => [paymentNotif, ...prev.filter((n) => n.id !== paymentNotif.id)]);
        void createNotificationInFirestore(newOrder.userId, paymentNotif).catch((err) => {
          reportFirestoreError('saving payment notification', err);
        });
      }

      // Clear checkout state after order creation
      setBasket([]);
      setPendingDraftState(null);
      savePendingDraft(null);

      return newOrder;
    },
    [basket, reportFirestoreError]
  );

  const updateChildOrderStatus = useCallback(
    (parentOrderId: string, childOrderId: string, nextStatus: OrderStatus) => {
      const updated = applyChildStatusTransition(
        ordersRef.current,
        parentOrderId,
        childOrderId,
        nextStatus
      );
      saveOrders(updated);
      setOrders(updated);

      const updatedParent = updated.find((p) => p.id === parentOrderId);
      if (updatedParent) {
        void updateOrderInFirestore(updatedParent).catch((err) => {
          reportFirestoreError('updating order status', err);
        });
      }

      const targetUserId = updatedParent?.userId;
      if (targetUserId) {
        const statusNotif: MockNotification = {
          id: `notif-status-${childOrderId}-${Date.now()}`,
          userId: targetUserId,
          createdAtMs: Date.now(),
          type: nextStatus === 'Completed' ? 'output' : 'status',
          title: {
            en: `${childOrderId} updated to ${nextStatus}`,
            hi: `${childOrderId} की स्थिति अब ${nextStatus} है`,
          },
          body: {
            en:
              nextStatus === 'Completed'
                ? 'Your application is completed and ready for download inside My Orders.'
                : `Bharat Center team updated your application status to ${nextStatus}.`,
            hi:
              nextStatus === 'Completed'
                ? 'आपका आवेदन पूर्ण हो गया है और डाउनलोड के लिए तैयार है।'
                : `भारत सेंटर टीम ने आपके आवेदन की स्थिति ${nextStatus} कर दी है।`,
          },
          timestamp: formatShortTimelineTimestamp(),
          orderLink: `/orders/${parentOrderId}/service/${childOrderId}`,
          read: false,
        };
        appendCachedNotificationForUser(targetUserId, statusNotif);
        if (authUserRef.current?.uid === targetUserId) {
          setNotifications((prev) => [statusNotif, ...prev]);
        }
        void createNotificationInFirestore(targetUserId, statusNotif).catch((err) => {
          reportFirestoreError('saving status notification', err);
        });
      }
    },
    [reportFirestoreError]
  );

  const submitSupportRequest = useCallback(
    (input: {
      customerName?: string;
      mobile?: string;
      orderRef: string;
      serviceLabel: string;
      queryNote: string;
    }) => {
      const activeProfile = customerProfileRef.current;
      const customerName =
        input.customerName?.trim() || activeProfile?.fullName || 'Bharat Center Customer';
      const mobile = input.mobile?.trim() || activeProfile?.mobile || '+91 98XXXXXX10';
      const orderRef = input.orderRef.trim() || 'General';
      const serviceLabel = input.serviceLabel.trim() || 'Customer Support';
      const queryNote = input.queryNote.trim();
      if (!queryNote) return;

      const optimisticTicket: SupportCallbackRequest = {
        id: `sup-${Date.now().toString().slice(-5)}`,
        customerName,
        mobile,
        orderRef,
        serviceLabel,
        queryNote,
        timeLabel: 'Just now',
        createdAtMs: Date.now(),
        resolved: false,
      };

      setSupportRequests((prev) => {
        const next = [optimisticTicket, ...prev];
        saveCachedSupportRequests(next);
        return next;
      });

      void createSupportRequestInFirestore({
        customerName,
        mobile,
        orderRef,
        serviceLabel,
        queryNote,
      }).catch((err) => {
        reportFirestoreError('saving support request', err);
      });
    },
    [reportFirestoreError]
  );

  const toggleSupportRequestResolved = useCallback(
    (ticketId: string) => {
      const target = supportRequestsRef.current.find((r) => r.id === ticketId);
      if (!target) return;
      const nextResolved = !target.resolved;

      setSupportRequests((prev) => {
        const next = prev.map((item) =>
          item.id === ticketId ? {...item, resolved: nextResolved} : item
        );
        saveCachedSupportRequests(next);
        return next;
      });

      void updateSupportRequestResolvedInFirestore(target, nextResolved).catch((err) => {
        reportFirestoreError('updating support ticket', err);
      });
    },
    [reportFirestoreError]
  );

  const addToBasket = (service: SubServiceOption) => {
    setBasket((prev) => (prev.some((item) => item.id === service.id) ? prev : [...prev, service]));
  };

  const removeFromBasket = (serviceId: string) => {
    setBasket((prev) => prev.filter((item) => item.id !== serviceId));
  };

  const clearBasket = () => setBasket([]);

  const isInBasket = (serviceId: string) => basket.some((item) => item.id === serviceId);

  const unreadCount = authUser && !isAuthorizedAdmin(authUser)
    ? notifications.filter((n) => !n.read).length
    : 0;

  const markNotificationRead = (id: string) => {
    const uid = authUserRef.current?.uid;
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? {...n, read: true} : n));
      if (uid) saveCachedNotificationsForUser(uid, next);
      return next;
    });
    const target = notifications.find((n) => n.id === id);
    const firestoreId = target?.firestoreDocId || id;
    if (uid) {
      void markNotificationReadInFirestore(firestoreId).catch(() => {
        // Ignore if notification exists only in local cache
      });
    }
  };

  const markAllNotificationsRead = () => {
    const uid = authUserRef.current?.uid;
    const unreadIds = notifications
      .filter((n) => !n.read)
      .map((n) => n.firestoreDocId || n.id);
    setNotifications((prev) => {
      const next = prev.map((n) => ({...n, read: true}));
      if (uid) saveCachedNotificationsForUser(uid, next);
      return next;
    });
    if (uid && unreadIds.length > 0) {
      void markAllNotificationsReadInFirestore(unreadIds).catch(() => {
        // Ignore if any notification exists only in local cache
      });
    }
  };

  const renameDocument = (id: string, nextLabel: string) => {
    const clean = nextLabel.trim();
    if (!clean) return;
    setDocuments((prev) => prev.map((doc) => (doc.id === id ? {...doc, label: clean} : doc)));
  };

  const deleteDocumentPreview = (id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  const isProfileComplete = isCustomerProfileComplete(authUser, customerProfile);

  return (
    <PreviewStateContext.Provider
      value={{
        authUser,
        authInitialized,
        customerProfile,
        profileLoading,
        isProfileComplete,
        saveCustomerProfile,
        syncCustomerProfile,
        logoutCustomer,
        pendingServiceToApply,
        setPendingServiceToApply,
        returnPage,
        setReturnPage,
        registeredUsers,
        allServices,
        services,
        allServiceCategories,
        serviceCategories,
        servicesLoading,
        saveServiceItem,
        deleteServiceItem,
        orders,
        placePaidOrder,
        updateChildOrderStatus,
        refreshOrdersFromStorage,
        supportRequests,
        submitSupportRequest,
        toggleSupportRequestResolved,
        firestoreNotice,
        clearFirestoreNotice,
        pendingApplicationDraft,
        setPendingApplicationDraft,
        basket,
        addToBasket,
        removeFromBasket,
        clearBasket,
        isInBasket,
        notifications,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
        documents,
        renameDocument,
        deleteDocumentPreview,
        whatsappConsent,
        setWhatsappConsent,
        pushEnabled,
        setPushEnabled,
      }}
    >
      {children}
    </PreviewStateContext.Provider>
  );
};

export function usePreviewState() {
  const ctx = useContext(PreviewStateContext);
  if (!ctx) throw new Error('usePreviewState must be used within PreviewStateProvider');
  return ctx;
}
