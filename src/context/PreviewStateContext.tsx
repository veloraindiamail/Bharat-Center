import React, {createContext, useContext, useState} from 'react';
import type {SubServiceOption} from '../data/mockCatalogue';
import {
  MOCK_NOTIFICATIONS,
  MOCK_SAVED_DOCUMENTS,
  type MockNotification,
  type MockSavedDocument,
} from '../data/mockPreviewData';

interface PreviewStateContextValue {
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
  const [basket, setBasket] = useState<SubServiceOption[]>([]);
  const [notifications, setNotifications] = useState<MockNotification[]>(MOCK_NOTIFICATIONS);
  const [documents, setDocuments] = useState<MockSavedDocument[]>(MOCK_SAVED_DOCUMENTS);
  // Strictly unchecked by default per Addendum A5
  const [whatsappConsent, setWhatsappConsent] = useState<boolean>(false);
  const [pushEnabled, setPushEnabled] = useState<boolean>(false);

  const addToBasket = (service: SubServiceOption) => {
    setBasket((prev) => (prev.some((item) => item.id === service.id) ? prev : [...prev, service]));
  };

  const removeFromBasket = (serviceId: string) => {
    setBasket((prev) => prev.filter((item) => item.id !== serviceId));
  };

  const clearBasket = () => setBasket([]);

  const isInBasket = (serviceId: string) => basket.some((item) => item.id === serviceId);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? {...n, read: true} : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({...n, read: true})));
  };

  const renameDocument = (id: string, nextLabel: string) => {
    const clean = nextLabel.trim();
    if (!clean) return;
    setDocuments((prev) => prev.map((doc) => (doc.id === id ? {...doc, label: clean} : doc)));
  };

  const deleteDocumentPreview = (id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  return (
    <PreviewStateContext.Provider
      value={{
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
