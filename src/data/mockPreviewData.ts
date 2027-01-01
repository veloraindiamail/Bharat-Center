import type {BilingualText} from '../i18n/LocalizationContext';

export type OrderStatus =
  | 'Draft'
  | 'Payment Pending'
  | 'Pending'
  | 'Submitted'
  | 'Under Review'
  | 'Need Information'
  | 'Processing'
  | 'External Processing'
  | 'Completed'
  | 'Rejected / Unable to Process'
  | 'Cancelled';

export interface SubmittedFormField {
  label: string;
  value: string;
}

export interface UploadedOrderDocument {
  id: string;
  slotLabel: string;
  fileName: string;
  sizeLabel: string;
  mimeType?: string;
  previewDataUrl?: string;
}

export interface TrackerStepState {
  documentsUploaded: boolean;
  detailsCompleted: boolean;
  paymentCompleted: boolean;
  teamProcessing: boolean;
  finalOutputReady: boolean;
}

export interface OrderTimelineEvent {
  id: string;
  timestamp: string;
  title: BilingualText;
  detail: BilingualText;
  actor: 'customer' | 'team' | 'system';
}

export interface MockChildServiceOrder {
  id: string;
  parentOrderId: string;
  categoryCode: string;
  serviceSlug: string;
  categorySlug: string;
  serviceTitle: BilingualText;
  feeSnapshotInr: number;
  status: OrderStatus;
  tracker: TrackerStepState;
  stepDates?: Partial<Record<keyof TrackerStepState | 'processed', string>>;
  estimatedCompletionDate?: string;
  etaText: BilingualText;
  publicDelayReason?: BilingualText;
  missingInfoRequest?: BilingualText;
  finalOutputName?: string;
  linkedDocLabels: string[];
  applicantMobile?: string;
  submittedFormDetails?: SubmittedFormField[];
  uploadedDocuments?: UploadedOrderDocument[];
  adminHandler: 'owner' | 'unassigned';
  adminInternalNote: string; // Strictly hidden from Customer UI views
  timeline: OrderTimelineEvent[];
}

export interface CustomerUserProfile {
  uid: string;
  fullName: string;
  mobile: string;
  email?: string;
  photoURL?: string;
  state: string;
  district: string;
  whatsappOptIn: boolean;
  authProvider: 'mobile' | 'google';
  createdAtLabel?: string;
  createdAtMs?: number;
}

export interface MockParentOrder {
  id: string;
  firestoreDocId?: string;
  userId?: string;
  createdAt: string;
  createdAtMs?: number;
  updatedAtMs?: number;
  customerName: string;
  customerEmail?: string;
  applicantMobile?: string;
  customerState: string;
  customerDistrict: string;
  totalSnapshotInr: number;
  paymentProvider: string;
  paymentStatus: 'Paid' | 'Verified Paid' | 'Payment Pending';
  paymentReference: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  receiptRef: string;
  children: MockChildServiceOrder[];
}

export interface SupportCallbackRequest {
  id: string;
  firestoreDocId?: string;
  customerName: string;
  mobile: string;
  orderRef: string;
  serviceLabel: string;
  queryNote: string;
  timeLabel: string;
  createdAtMs?: number;
  resolved: boolean;
}

export interface MockSavedDocument {
  id: string;
  label: string;
  type: string;
  mime: string;
  sizeLabel: string;
  uploadedAt: string;
  linkedOrderIds: string[];
}

export interface MockNotification {
  id: string;
  firestoreDocId?: string;
  userId?: string;
  createdAtMs?: number;
  type: 'payment' | 'missing_info' | 'status' | 'delay' | 'output';
  title: BilingualText;
  body: BilingualText;
  timestamp: string;
  orderLink: string;
  read: boolean;
}

export interface FAQItem {
  id: string;
  category: 'general' | 'pricing' | 'privacy' | 'tracking';
  question: BilingualText;
  answer: BilingualText;
}

export const MOCK_PARENT_ORDERS: MockParentOrder[] = [];

export const MOCK_SAVED_DOCUMENTS: MockSavedDocument[] = [
  {
    id: 'doc-101',
    label: 'Aadhaar_Address_Proof.pdf',
    type: 'Identity & Address Proof',
    mime: 'application/pdf',
    sizeLabel: '420 KB',
    uploadedAt: '08 Dec 2026',
    linkedOrderIds: ['PAN-1001', 'VOT-1001'],
  },
  {
    id: 'doc-102',
    label: 'PAN_Card_Scan.pdf',
    type: 'PAN Copy',
    mime: 'application/pdf',
    sizeLabel: '285 KB',
    uploadedAt: '08 Dec 2026',
    linkedOrderIds: ['GST-1001'],
  },
  {
    id: 'doc-103',
    label: 'Cancelled_Cheque.jpg',
    type: 'Bank Account Proof',
    mime: 'image/jpeg',
    sizeLabel: '610 KB',
    uploadedAt: '08 Dec 2026',
    linkedOrderIds: ['GST-1001', 'PF-1003'],
  },
  {
    id: 'doc-104',
    label: 'Passport_Size_Photo.png',
    type: 'Photograph',
    mime: 'image/png',
    sizeLabel: '190 KB',
    uploadedAt: '07 Dec 2026',
    linkedOrderIds: [],
  },
];

export const MOCK_NOTIFICATIONS: MockNotification[] = [
  {
    id: 'notif-1',
    type: 'missing_info',
    title: {en: 'Action needed on GST-1001', hi: 'GST-1001 पर कार्रवाई आवश्यक है'},
    body: {
      en: 'Please upload a clearer electricity bill + NOC so our team can continue your GST Registration assistance.',
      hi: 'कृपया स्पष्ट बिजली बिल + NOC अपलोड करें ताकि टीम आपका जीएसटी पंजीकरण कार्य आगे बढ़ा सके।',
    },
    timestamp: '08 Dec, 06:02 PM',
    orderLink: '/orders/ORD-1001/service/GST-1001',
    read: false,
  },
  {
    id: 'notif-2',
    type: 'output',
    title: {en: 'Final output ready for PAN-1001', hi: 'PAN-1001 का अंतिम आउटपुट तैयार है'},
    body: {
      en: 'Your PAN Correction deliverable is ready for authorized download inside your order tracker.',
      hi: 'आपका पैन सुधार दस्तावेज़ ऑर्डर ट्रैकर में सुरक्षित डाउनलोड के लिए उपलब्ध है।',
    },
    timestamp: '09 Dec, 11:06 AM',
    orderLink: '/orders/ORD-1001/service/PAN-1001',
    read: false,
  },
  {
    id: 'notif-3',
    type: 'delay',
    title: {en: 'Revised ETA update for PASS-1002', hi: 'PASS-1002 के लिए संशोधित ETA अपडेट'},
    body: {
      en: 'External Passport Seva maintenance caused a short slot-check delay. Revised team ETA shared.',
      hi: 'बाहरी पासपोर्ट सेवा पोर्टल रखरखाव के कारण थोड़ा विलंब हुआ है। संशोधित टीम ETA साझा किया गया है।',
    },
    timestamp: '10 Dec, 09:32 AM',
    orderLink: '/orders/ORD-1002/service/PASS-1002',
    read: true,
  },
];

export const MOCK_FAQS: FAQItem[] = [
  {
    id: 'faq-1',
    category: 'tracking',
    question: {
      en: 'How long does it take to process my PAN Card, Voter ID, or Passport application?',
      hi: 'मेरे पैन कार्ड, वोटर आईडी या पासपोर्ट आवेदन को प्रोसेस होने में कितना समय लगता है?',
    },
    answer: {
      en: 'Our team typically reviews your documents and completes your application submission within 12–24 hours of receiving complete details. Once submitted, final approval and dispatch timelines depend on the respective issuing authority—typically 7–15 working days for PAN Card, 15–30 days for Voter ID verification, and as per your selected Passport Seva appointment slot.',
      hi: 'पूर्ण विवरण प्राप्त होने के बाद हमारी टीम सामान्यतः 12–24 घंटों के भीतर आपके दस्तावेज़ों की समीक्षा और आवेदन जमा करने का कार्य पूरा कर लेती है। इसके बाद अंतिम स्वीकृति और डिलीवरी संबंधित विभाग के अनुसार होती है—आमतौर पर पैन कार्ड के लिए 7–15 कार्यदिवस, वोटर आईडी के लिए 15–30 दिन और पासपोर्ट के लिए आपके चुने गए अपॉइंटमेंट स्लॉट के अनुसार।',
    },
  },
  {
    id: 'faq-2',
    category: 'general',
    question: {
      en: 'What documents are required, and how do I upload them safely?',
      hi: 'कौन-से दस्तावेज़ आवश्यक हैं, और मैं उन्हें सुरक्षित रूप से कैसे अपलोड करूँ?',
    },
    answer: {
      en: 'Every service page displays a clear, upfront checklist of required documents—such as Aadhaar, existing ID proof, passport-size photo, or bank proof—before you begin. You can upload PDF, JPG, or PNG files (up to 5 MB) directly from your phone camera, gallery, or computer into your private encrypted Documents Vault.',
      hi: 'हर सेवा पेज पर आवेदन शुरू करने से पहले आवश्यक दस्तावेज़ों की स्पष्ट चेकलिस्ट (जैसे आधार, पहचान पत्र, फ़ोटो या बैंक प्रमाण) दिखाई जाती है। आप सीधे अपने फ़ोन कैमरे, गैलरी या कंप्यूटर से PDF, JPG या PNG फ़ाइलें (5 MB तक) अपने निजी एन्क्रिप्टेड डॉक्यूमेंट्स वॉल्ट में सुरक्षित अपलोड कर सकते हैं।',
    },
  },
  {
    id: 'faq-3',
    category: 'tracking',
    question: {
      en: 'How can I track the real-time status of my application?',
      hi: 'मैं अपने आवेदन की रीयल-टाइम स्थिति कैसे ट्रैक कर सकता हूँ?',
    },
    answer: {
      en: 'Use your Order ID on the homepage Quick Track bar or visit My Orders in your dashboard. Every individual service includes a live 5-step horizontal progress tracker showing document verification, details review, payment confirmation, team processing, and final output delivery—plus instant in-app alerts for every update.',
      hi: 'होमपेज पर क्विक ट्रैक बॉक्स में अपना ऑर्डर आईडी दर्ज करें या डैशबोर्ड में "मेरे ऑर्डर" खोलें। प्रत्येक सेवा के लिए लाइव 5-चरणीय हॉरिज़ॉन्टल ट्रैकर और हर अपडेट पर तुरंत इन-ऐप सूचनाएँ उपलब्ध हैं।',
    },
  },
  {
    id: 'faq-4',
    category: 'general',
    question: {
      en: 'What if there is a mistake in my submitted details or documents?',
      hi: 'यदि मेरे जमा किए गए विवरण या दस्तावेज़ों में कोई त्रुटि हो जाए तो क्या होगा?',
    },
    answer: {
      en: 'Our team carefully checks every form and uploaded scan before submission. If a document is blurry, cropped, or mismatched, we pause your application immediately, notify you under "Need Information", and let you upload a corrected file—or you can reach out through Support before processing starts so we can fix it right away.',
      hi: 'हमारी टीम आवेदन जमा करने से पहले प्रत्येक फ़ॉर्म और स्कैन की सावधानीपूर्वक जाँच करती है। यदि कोई दस्तावेज़ धुंधला या अपूर्ण हो, तो हम तुरंत आपको "अतिरिक्त जानकारी आवश्यक" अलर्ट भेजते हैं ताकि आप सही फ़ाइल अपलोड कर सकें, या आप सहायता टीम से संपर्क करके इसे तुरंत सुधारवा सकते हैं।',
    },
  },
  {
    id: 'faq-5',
    category: 'privacy',
    question: {
      en: 'Is my personal data and uploaded ID proof kept secure and private?',
      hi: 'क्या मेरा व्यक्तिगत डेटा और अपलोड किए गए पहचान पत्र सुरक्षित और निजी रखे जाते हैं?',
    },
    answer: {
      en: 'Yes. All uploaded identity proofs are stored in private, access-controlled storage with no public download links and are never sold or shared with third parties. You stay in complete control—you can rename, replace, or permanently delete any saved document from your Documents Vault at any time. We also never ask for bank OTPs, UPI PINs, or card PINs.',
      hi: 'हाँ। आपके सभी पहचान पत्र निजी और सुरक्षित स्टोरेज में रखे जाते हैं, जिनका कोई पब्लिक लिंक नहीं होता और इन्हें कभी किसी तीसरे पक्ष को नहीं बेचा या साझा किया जाता। आप जब चाहें अपने डॉक्यूमेंट्स वॉल्ट से किसी भी फ़ाइल को स्थायी रूप से डिलीट कर सकते हैं। हम कभी बैंक OTP, UPI PIN या कार्ड PIN नहीं माँगते।',
    },
  },
];
