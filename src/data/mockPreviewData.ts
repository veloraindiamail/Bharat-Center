import type {BilingualText} from '../i18n/LocalizationContext';

export type OrderStatus =
  | 'Draft'
  | 'Payment Pending'
  | 'Submitted'
  | 'Under Review'
  | 'Need Information'
  | 'Processing'
  | 'External Processing'
  | 'Completed'
  | 'Rejected / Unable to Process'
  | 'Cancelled';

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
  etaText: BilingualText;
  publicDelayReason?: BilingualText;
  missingInfoRequest?: BilingualText;
  finalOutputName?: string;
  linkedDocLabels: string[];
  adminHandler: 'owner' | 'unassigned';
  adminInternalNote: string; // Strictly hidden from Customer UI views
  timeline: OrderTimelineEvent[];
}

export interface MockParentOrder {
  id: string;
  createdAt: string;
  customerName: string;
  customerState: string;
  customerDistrict: string;
  totalSnapshotInr: number;
  paymentProvider: 'PhonePe';
  paymentStatus: 'Verified Paid (Mock Preview)' | 'Payment Pending (Mock Preview)';
  paymentReference: string;
  receiptRef: string;
  children: MockChildServiceOrder[];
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

export const MOCK_PARENT_ORDERS: MockParentOrder[] = [
  {
    id: 'ORD-1001',
    createdAt: '08 Dec 2026, 10:15 AM',
    customerName: 'Aarav Sharma (Sample)',
    customerState: 'Uttar Pradesh',
    customerDistrict: 'Lucknow',
    totalSnapshotInr: 997,
    paymentProvider: 'PhonePe',
    paymentStatus: 'Verified Paid (Mock Preview)',
    paymentReference: 'PP-MOCK-882410',
    receiptRef: 'RCPT-1001',
    children: [
      {
        id: 'PAN-1001',
        parentOrderId: 'ORD-1001',
        categoryCode: 'PAN',
        categorySlug: 'pan-card',
        serviceSlug: 'pan-correction-update',
        serviceTitle: {
          en: 'PAN Correction / Update Assistance',
          hi: 'पैन सुधार / अपडेट सहायता',
        },
        feeSnapshotInr: 229,
        status: 'Completed',
        tracker: {
          documentsUploaded: true,
          detailsCompleted: true,
          paymentCompleted: true,
          teamProcessing: true,
          finalOutputReady: true,
        },
        etaText: {en: 'Delivered on 09 Dec 2026', hi: '09 दिसं 2026 को पूर्ण'},
        finalOutputName: 'PAN-1001-Acknowledgement-And-Output.pdf',
        linkedDocLabels: ['Aadhaar_Address_Proof.pdf', 'Existing_PAN_Copy.jpg'],
        adminHandler: 'owner',
        adminInternalNote: 'Owner verified spelling match and uploaded official acknowledgement PDF.',
        timeline: [
          {
            id: 'ev-1',
            timestamp: '08 Dec, 10:15 AM',
            title: {en: 'Combined payment verified', hi: 'संयुक्त भुगतान सत्यापित'},
            detail: {en: 'Child order PAN-1001 activated under parent ORD-1001.', hi: 'पेरेंट ORD-1001 के तहत PAN-1001 सक्रिय हुआ।'},
            actor: 'system',
          },
          {
            id: 'ev-2',
            timestamp: '08 Dec, 02:40 PM',
            title: {en: 'Team processing completed', hi: 'टीम प्रोसेसिंग पूर्ण'},
            detail: {en: 'Details reviewed and correction request prepared accurately.', hi: 'विवरण की समीक्षा कर सुधार अनुरोध तैयार किया गया।'},
            actor: 'team',
          },
          {
            id: 'ev-3',
            timestamp: '09 Dec, 11:05 AM',
            title: {en: 'Final output ready for secure download', hi: 'अंतिम आउटपुट सुरक्षित डाउनलोड हेतु तैयार'},
            detail: {en: 'Your private PDF deliverable is available below.', hi: 'आपकी निजी PDF फ़ाइल नीचे डाउनलोड हेतु उपलब्ध है।'},
            actor: 'team',
          },
        ],
      },
      {
        id: 'VOT-1001',
        parentOrderId: 'ORD-1001',
        categoryCode: 'VOT',
        categorySlug: 'voter-id',
        serviceSlug: 'voter-address-shifting',
        serviceTitle: {
          en: 'Voter ID Address Shifting Assistance',
          hi: 'मतदाता पता स्थानांतरण सहायता',
        },
        feeSnapshotInr: 169,
        status: 'External Processing',
        tracker: {
          documentsUploaded: true,
          detailsCompleted: true,
          paymentCompleted: true,
          teamProcessing: true,
          finalOutputReady: false,
        },
        etaText: {
          en: 'Awaiting external ERO/BLO department verification',
          hi: 'बाहरी ERO/BLO विभागीय सत्यापन की प्रतीक्षा',
        },
        linkedDocLabels: ['Aadhaar_Address_Proof.pdf', 'Existing_Voter_EPIC.pdf'],
        adminHandler: 'owner',
        adminInternalNote: 'Form 8 submitted cleanly; waiting on local ERO approval timeline.',
        timeline: [
          {
            id: 'ev-v1',
            timestamp: '08 Dec, 10:15 AM',
            title: {en: 'Order activated', hi: 'ऑर्डर सक्रिय'},
            detail: {en: 'Payment verified and queued for review.', hi: 'भुगतान सत्यापित और समीक्षा हेतु कतार में।'},
            actor: 'system',
          },
          {
            id: 'ev-v2',
            timestamp: '08 Dec, 05:20 PM',
            title: {en: 'Team processing complete — External Processing', hi: 'टीम प्रोसेसिंग पूर्ण — बाहरी प्रोसेसिंग'},
            detail: {
              en: 'Bharat Center team work is complete. Step 5 remains pending until the Election Commission portal releases the updated record.',
              hi: 'भारत सेंटर टीम का कार्य पूर्ण है। निर्वाचन आयोग पोर्टल से अपडेट जारी होने तक चरण 5 लंबित रहेगा।',
            },
            actor: 'team',
          },
        ],
      },
      {
        id: 'GST-1001',
        parentOrderId: 'ORD-1001',
        categoryCode: 'GST',
        categorySlug: 'gst',
        serviceSlug: 'gst-registration',
        serviceTitle: {
          en: 'GST Registration Assistance',
          hi: 'जीएसटी पंजीकरण सहायता',
        },
        feeSnapshotInr: 599,
        status: 'Need Information',
        tracker: {
          documentsUploaded: true,
          detailsCompleted: true,
          paymentCompleted: true,
          teamProcessing: false,
          finalOutputReady: false,
        },
        etaText: {
          en: 'Paused until requested document is uploaded',
          hi: 'माँगा गया दस्तावेज़ अपलोड होने तक रुका हुआ',
        },
        missingInfoRequest: {
          en: 'Please upload a clearer copy of the latest electricity bill (within 2 months) along with owner NOC for the business premises.',
          hi: 'कृपया व्यावसायिक पते के लिए नवीनतम बिजली बिल (2 माह के भीतर) की स्पष्ट प्रति और प्रॉपर्टी मालिक का NOC अपलोड करें।',
        },
        linkedDocLabels: ['PAN_Card_Scan.pdf', 'Cancelled_Cheque.jpg'],
        adminHandler: 'owner',
        adminInternalNote: 'Utility bill corner was cropped; requested legible re-upload.',
        timeline: [
          {
            id: 'ev-g1',
            timestamp: '08 Dec, 10:15 AM',
            title: {en: 'Order activated', hi: 'ऑर्डर सक्रिय'},
            detail: {en: 'Combined payment verified under ORD-1001.', hi: 'ORD-1001 के तहत संयुक्त भुगतान सत्यापित।'},
            actor: 'system',
          },
          {
            id: 'ev-g2',
            timestamp: '08 Dec, 06:00 PM',
            title: {en: 'Additional document requested', hi: 'अतिरिक्त दस्तावेज़ का अनुरोध'},
            detail: {
              en: 'Team flagged blurry utility bill and requested a clear copy to avoid portal rejection.',
              hi: 'पोर्टल अस्वीकृति से बचने के लिए टीम ने स्पष्ट बिजली बिल की प्रति माँगी है।',
            },
            actor: 'team',
          },
        ],
      },
    ],
  },
  {
    id: 'ORD-1002',
    createdAt: '09 Dec 2026, 04:30 PM',
    customerName: 'Aarav Sharma (Sample)',
    customerState: 'Maharashtra',
    customerDistrict: 'Pune',
    totalSnapshotInr: 498,
    paymentProvider: 'PhonePe',
    paymentStatus: 'Verified Paid (Mock Preview)',
    paymentReference: 'PP-MOCK-882955',
    receiptRef: 'RCPT-1002',
    children: [
      {
        id: 'PASS-1002',
        parentOrderId: 'ORD-1002',
        categoryCode: 'PASS',
        categorySlug: 'passport',
        serviceSlug: 'passport-reissue-assistance',
        serviceTitle: {
          en: 'Passport Reissue Assistance',
          hi: 'पासपोर्ट री-इश्यू सहायता',
        },
        feeSnapshotInr: 349,
        status: 'Processing',
        tracker: {
          documentsUploaded: true,
          detailsCompleted: true,
          paymentCompleted: true,
          teamProcessing: false,
          finalOutputReady: false,
        },
        etaText: {en: 'Revised team ETA: 10 Dec 2026, 06:00 PM', hi: 'संशोधित टीम ETA: 10 दिसं 2026, शाम 06:00'},
        publicDelayReason: {
          en: 'Temporary scheduled maintenance on the external Passport Seva portal delayed slot verification; our team is monitoring and will update shortly.',
          hi: 'बाहरी पासपोर्ट सेवा पोर्टल के रखरखाव के कारण स्लॉट जाँच में थोड़ा विलंब हुआ है; हमारी टीम निगरानी कर रही है।',
        },
        linkedDocLabels: ['Old_Passport_Pages.pdf'],
        adminHandler: 'owner',
        adminInternalNote: 'Checking PSK Pune slots after portal maintenance window.',
        timeline: [
          {
            id: 'ev-p1',
            timestamp: '09 Dec, 04:30 PM',
            title: {en: 'Order submitted', hi: 'ऑर्डर प्राप्त हुआ'},
            detail: {en: 'Payment verified and assigned for review.', hi: 'भुगतान सत्यापित और समीक्षा हेतु सक्रिय।'},
            actor: 'system',
          },
          {
            id: 'ev-p2',
            timestamp: '10 Dec, 09:30 AM',
            title: {en: 'Processing in progress (Revised ETA shared)', hi: 'प्रोसेसिंग जारी (संशोधित ETA साझा)'},
            detail: {en: 'Customer informed politely regarding external portal maintenance.', hi: 'बाहरी पोर्टल रखरखाव के बारे में ग्राहक को सूचित किया गया।'},
            actor: 'team',
          },
        ],
      },
      {
        id: 'PF-1003',
        parentOrderId: 'ORD-1002',
        categoryCode: 'PF',
        categorySlug: 'pf-epfo',
        serviceSlug: 'pf-kyc-assistance',
        serviceTitle: {
          en: 'PF KYC Update Assistance',
          hi: 'पीएफ KYC अपडेट सहायता',
        },
        feeSnapshotInr: 149,
        status: 'Under Review',
        tracker: {
          documentsUploaded: true,
          detailsCompleted: true,
          paymentCompleted: true,
          teamProcessing: false,
          finalOutputReady: false,
        },
        etaText: {en: 'Target: within 12–24 hours (team review)', hi: 'लक्ष्य: 12–24 घंटे के भीतर (टीम समीक्षा)'},
        linkedDocLabels: ['Cancelled_Cheque.jpg'],
        adminHandler: 'unassigned', // Tracked internally in Admin Unassigned view; NEVER exposed to customer!
        adminInternalNote: 'Queued in Unassigned bucket pending owner batch check.',
        timeline: [
          {
            id: 'ev-pf1',
            timestamp: '09 Dec, 04:30 PM',
            title: {en: 'Submitted & Under Review', hi: 'जमा एवं समीक्षाधीन'},
            detail: {en: 'Documents received and queued for team verification.', hi: 'दस्तावेज़ प्राप्त हुए और टीम सत्यापन हेतु कतार में हैं।'},
            actor: 'system',
          },
        ],
      },
    ],
  },
];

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
    category: 'general',
    question: {
      en: 'Is Bharat Center a government website or official CSC portal?',
      hi: 'क्या भारत सेंटर कोई सरकारी वेबसाइट या आधिकारिक CSC पोर्टल है?',
    },
    answer: {
      en: 'No. Bharat Center is an independent, privately operated online service-assistance platform. We help customers review documents, prepare applications accurately, and track progress transparently. Official government departments make all final decisions and control external timelines.',
      hi: 'नहीं। भारत सेंटर एक स्वतंत्र, निजी रूप से संचालित ऑनलाइन सेवा-सहायता मंच है। हम दस्तावेज़ जाँचने, आवेदन तैयार करने और प्रगति ट्रैक करने में मदद करते हैं। अंतिम निर्णय संबंधित सरकारी विभाग ही करते हैं।',
    },
  },
  {
    id: 'faq-2',
    category: 'pricing',
    question: {
      en: 'Are official government portal fees included in Bharat Center’s assistance fee?',
      hi: 'क्या भारत सेंटर के सहायता शुल्क में आधिकारिक सरकारी पोर्टल शुल्क शामिल हैं?',
    },
    answer: {
      en: 'No. Bharat Center’s assistance fee is always displayed separately from official portal or third-party charges. Where official fees vary or depend on application type (such as Normal vs Tatkaal Passport), we disclose that clearly before checkout.',
      hi: 'नहीं। भारत सेंटर का सहायता शुल्क हमेशा आधिकारिक पोर्टल या तृतीय-पक्ष शुल्क से अलग दिखाया जाता है। जहाँ आधिकारिक शुल्क भिन्न होते हैं, वह चेकआउट से पहले स्पष्ट रूप से बताया जाता है।',
    },
  },
  {
    id: 'faq-3',
    category: 'tracking',
    question: {
      en: 'Can I request multiple services in a single checkout and track them separately?',
      hi: 'क्या मैं एक ही चेकआउट में कई सेवाएँ ऑर्डर करके उन्हें अलग-अलग ट्रैक कर सकता हूँ?',
    },
    answer: {
      en: 'Yes. Combined checkout creates one Parent Order (for example, ORD-1001) and separate Child Service Orders (such as PAN-1001, VOT-1001, and GST-1001). Each child service has its own independent 5-step horizontal tracker so one service can finish while another is still in progress.',
      hi: 'हाँ। संयुक्त चेकआउट से एक पेरेंट ऑर्डर (जैसे ORD-1001) और अलग-अलग चाइल्ड सर्विस ऑर्डर (जैसे PAN-1001, VOT-1001, GST-1001) बनते हैं। प्रत्येक सेवा का अपना स्वतंत्र 5-चरणीय हॉरिज़ॉन्टल ट्रैकर होता है।',
    },
  },
  {
    id: 'faq-4',
    category: 'privacy',
    question: {
      en: 'What happens when I delete a saved document from My Documents?',
      hi: 'जब मैं "मेरे दस्तावेज़" से कोई सेव दस्तावेज़ डिलीट करता हूँ तो क्या होता है?',
    },
    answer: {
      en: 'When live storage is active, deleting a document immediately removes it from your dashboard, deletes the active private storage file, and removes linked metadata/associations. We never keep hidden copies for monetization, analytics, or AI training. Lawful backup/replica expiry and mandatory financial records are disclosed separately in our Privacy Policy.',
      hi: 'लाइव स्टोरेज में दस्तावेज़ डिलीट करने पर वह तुरंत आपके डैशबोर्ड से हटता है, सक्रिय निजी स्टोरेज फ़ाइल डिलीट होती है और लिंक मेटाडेटा हटा दिया जाता है। हम कभी छुपी प्रतियाँ नहीं रखते।',
    },
  },
  {
    id: 'faq-5',
    category: 'tracking',
    question: {
      en: 'Does the 12–24 hour target guarantee government approval within 24 hours?',
      hi: 'क्या 12–24 घंटे का लक्ष्य 24 घंटे में सरकारी स्वीकृति की गारंटी देता है?',
    },
    answer: {
      en: 'No. The 12–24 hour target applies strictly to Bharat Center’s internal team-side review and submission work where practical. External department processing, police verification, BLO visits, and biometric appointments depend solely on government departments.',
      hi: 'नहीं। 12–24 घंटे का लक्ष्य केवल भारत सेंटर की आंतरिक टीम-साइड समीक्षा व प्रोसेसिंग के लिए है। बाहरी विभागीय प्रक्रिया और स्वीकृति पूर्णतः सरकारी विभागों पर निर्भर करती है।',
    },
  },
  {
    id: 'faq-6',
    category: 'privacy',
    question: {
      en: 'Will Bharat Center ever ask for my bank OTP, UPI PIN, or card PIN?',
      hi: 'क्या भारत सेंटर कभी मेरा बैंक OTP, UPI PIN या कार्ड PIN माँगेगा?',
    },
    answer: {
      en: 'Never. While a legitimate government portal step (such as PAN or EPFO portal verification) may require a customer-side portal OTP, Bharat Center will never ask for bank OTPs, UPI PINs, card PINs, or unrelated account passwords.',
      hi: 'कभी नहीं। हालांकि कुछ सरकारी पोर्टल चरणों में ग्राहक की ओर से पोर्टल OTP की आवश्यकता हो सकती है, भारत सेंटर कभी भी बैंक OTP, UPI PIN, कार्ड PIN या असंबंधित पासवर्ड नहीं माँगता।',
    },
  },
];
