export interface ServiceDetailContent {
  displayTitle: string;
  displayTitleHi?: string;
  mandatoryLine: string;
  requiredDocuments: string[];
  requiredDocumentsHi?: string[];
  importantDetails: string[];
  importantDetailsHi?: string[];
}

export const OTP_COORDINATION_NOTICE =
  'Some portal steps may require a customer-side verification OTP or phone call. Bharat Center never asks for bank OTPs, UPI PINs, card PINs, or unrelated account passwords.';

export const OTP_COORDINATION_NOTICE_HI =
  'कुछ सरकारी पोर्टल चरणों में आपके मोबाइल पर वेरिफिकेशन OTP या हमारी टीम की कॉल आ सकती है। भारत सेंटर कभी भी बैंक OTP, UPI PIN, कार्ड PIN या किसी पासवर्ड की माँग नहीं करता।';

export const SERVICE_DETAIL_CONTENT: Record<string, ServiceDetailContent> = {
  // A. PAN Card Services
  'srv-pan-new': {
    displayTitle: 'Apply New PAN Card',
    displayTitleHi: 'नया पैन कार्ड बनवाएँ',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'Aadhaar Card',
      'Age / DOB Proof (10th Marksheet / 12th Marksheet / Birth Certificate / Ayushman Card / ABHA Card / Any 1 Valid Govt. ID)',
      '1 Recent Passport-Size Photo & Clear Signature on Blank White Paper',
    ],
    requiredDocumentsHi: [
      'आधार कार्ड',
      'उम्र / जन्मतिथि प्रमाण (10वीं या 12वीं की मार्कशीट / जन्म प्रमाण पत्र / आयुष्मान कार्ड / आभा कार्ड / कोई 1 मान्य सरकारी आईडी)',
      '1 ताज़ा पासपोर्ट साइज फोटो और सादे सफ़ेद कागज़ पर साफ हस्ताक्षर (Sign)',
    ],
    importantDetails: [
      'Our team completes form submission within 12–24 working hours.',
      'Digital e-PAN PDF is delivered to your email/dashboard within 3–7 working days.',
      'Complete PAN card processing takes approx. 7–30 days.',
      'Once approved, your physical PAN card is dispatched via India Post to your registered address.',
    ],
    importantDetailsHi: [
      'हमारी टीम 12–24 कामकाजी घंटों में आपका फ़ॉर्म जमा कर देती है।',
      'डिजिटल e-PAN PDF 3–7 कार्य दिवसों में आपके ईमेल या डैशबोर्ड पर मिल जाता है।',
      'पूरे पैन कार्ड प्रोसेस में लगभग 7–30 दिन लगते हैं।',
      'मंजूरी मिलने के बाद असली प्लास्टिक पैन कार्ड भारतीय डाक द्वारा आपके पते पर भेजा जाता है।',
    ],
  },
  'srv-pan-correction': {
    displayTitle: 'Correction / Update PAN',
    displayTitleHi: 'पैन कार्ड सुधार / अपडेट',
    mandatoryLine: '4 documents are mandatory for this service',
    requiredDocuments: [
      'Copy of Existing PAN Card (or PAN Number)',
      'Aadhaar Card',
      'Valid Proof for Correction (10th Marksheet / Marriage Certificate / Gazette / ID Proof)',
      '1 Passport-Size Photo & Clear Signature on Blank Paper',
    ],
    requiredDocumentsHi: [
      'पुराने पैन कार्ड की कॉपी (या पैन नंबर)',
      'आधार कार्ड',
      'सुधार के लिए मान्य कागज़ (10वीं मार्कशीट / विवाह प्रमाण पत्र / गजट / सरकारी आईडी)',
      '1 पासपोर्ट साइज फोटो और सादे कागज़ पर साफ हस्ताक्षर (Sign)',
    ],
    importantDetails: [
      'Team reviews and submits your correction request within 12–24 hours.',
      'Updated e-PAN PDF is generated in 5–10 working days after department verification.',
      'Physical updated PAN card takes approx. 15–30 days to reach your address by post.',
    ],
    importantDetailsHi: [
      'हमारी टीम 12–24 घंटों में आपका सुधार आवेदन जांचकर जमा करती है।',
      'जांच पूरी होने के 5–10 कार्य दिवसों में नया e-PAN PDF बन जाता है।',
      'सुधरा हुआ असली पैन कार्ड लगभग 15–30 दिनों में डाक द्वारा आपके घर पहुँचता है।',
    ],
  },
  'srv-pan-reprint': {
    displayTitle: 'Reprint / Lost PAN Card',
    displayTitleHi: 'खोया हुआ / दोबारा पैन कार्ड मँगवाएँ',
    mandatoryLine: '2 documents are mandatory for this service',
    requiredDocuments: [
      'Existing PAN Card Copy or Exact PAN Number',
      'Aadhaar Card (for address & identity verification)',
    ],
    requiredDocumentsHi: [
      'पुराने पैन कार्ड की कॉपी या सही पैन नंबर',
      'आधार कार्ड (पते और पहचान की पुष्टि के लिए)',
    ],
    importantDetails: [
      'Reprint order is processed by our team within 12–24 hours.',
      'Duplicate physical PAN card is dispatched to your Aadhaar-linked address within 7–20 working days.',
      'No details are changed in a reprint request.',
    ],
    importantDetailsHi: [
      'हमारी टीम 12–24 घंटों में रीप्रिंट ऑर्डर पूरा करती है।',
      'डुप्लिकेट प्लास्टिक पैन कार्ड 7–20 कार्य दिवसों में आधार वाले पते पर भेजा जाता है।',
      'रीप्रिंट में नाम, जन्मतिथि या कोई जानकारी नहीं बदलती।',
    ],
  },
  'srv-pan-download': {
    displayTitle: 'Instant e-PAN Download',
    displayTitleHi: 'तुरंत e-PAN डाउनलोड करें',
    mandatoryLine: '2 details/documents are mandatory for this service',
    requiredDocuments: [
      'Aadhaar Card (must be linked with an active mobile number for OTP)',
      'Existing PAN Number (if already allotted)',
    ],
    requiredDocumentsHi: [
      'आधार कार्ड (OTP के लिए चालू मोबाइल नंबर से जुड़ा होना ज़रूरी)',
      'मौजूदा पैन नंबर (अगर पहले से बना हुआ है)',
    ],
    importantDetails: [
      'Assistance is completed within 2–6 hours.',
      'Official password-protected e-PAN PDF is delivered directly on the same day once OTP verification is completed.',
    ],
    importantDetailsHi: [
      'यह काम 2–6 घंटों में पूरा हो जाता है।',
      'OTP पूरा होते ही उसी दिन असली e-PAN PDF आपको भेज दिया जाता है।',
    ],
  },

  // B. Voter ID Services
  'srv-voter-new': {
    displayTitle: 'New Voter Registration (Form 6)',
    displayTitleHi: 'नया वोटर आईडी कार्ड (फ़ॉर्म 6)',
    mandatoryLine: '4 documents are mandatory for this service',
    requiredDocuments: [
      'Aadhaar Card (Identity & Address Proof)',
      'Age Proof (10th Marksheet / Birth Certificate / Passport)',
      '1 Recent Passport-Size Photo',
      "Family Member's EPIC Number (optional/helpful for faster BLO verification)",
    ],
    requiredDocumentsHi: [
      'आधार कार्ड (पहचान और पते के लिए)',
      'उम्र का प्रमाण (10वीं मार्कशीट / जन्म प्रमाण पत्र / पासपोर्ट)',
      '1 ताज़ा पासपोर्ट साइज फोटो',
      'परिवार के किसी सदस्य का वोटर नंबर / EPIC (वैकल्पिक — जल्दी सत्यापन में मददगार)',
    ],
    importantDetails: [
      'Application submitted within 12–24 hours.',
      'BLO field verification takes 15–30 days as per Election Commission schedule.',
      'Digital e-EPIC becomes downloadable once approved; physical PVC Voter Card arrives by post in 30–45 days.',
    ],
    importantDetailsHi: [
      'आवेदन 12–24 घंटों में जमा किया जाता है।',
      'BLO सत्यापन में चुनाव आयोग के अनुसार 15–30 दिन लगते हैं।',
      'मंजूरी के बाद डिजिटल e-EPIC डाउनलोड कर सकते हैं; असली PVC कार्ड डाक से 30–45 दिनों में आता है।',
    ],
  },
  'srv-voter-correction': {
    displayTitle: 'Voter ID Correction (Form 8)',
    displayTitleHi: 'वोटर आईडी सुधार (फ़ॉर्म 8)',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'Existing Voter ID (EPIC) Number or Card Copy',
      'Aadhaar Card',
      'Supporting Proof for Name/DOB/Address Change (Electricity Bill / Marksheet / Rent Agreement)',
    ],
    requiredDocumentsHi: [
      'पुराने वोटर कार्ड का नंबर (EPIC) या कॉपी',
      'आधार कार्ड',
      'नाम/उम्र/पता सुधार का कागज़ (बिजली बिल / मार्कशीट / किरायानामा)',
    ],
    importantDetails: [
      'Team files Form 8 within 12–24 hours.',
      'ERO/BLO verification takes 15–30 working days.',
      'Updated e-EPIC can be downloaded online immediately after approval.',
    ],
    importantDetailsHi: [
      'हमारी टीम 12–24 घंटों में फ़ॉर्म 8 भरकर जमा करती है।',
      'ERO/BLO जांच में 15–30 कार्य दिवस लगते हैं।',
      'मंजूरी होते ही सुधरा हुआ डिजिटल वोटर कार्ड ऑनलाइन डाउनलोड हो जाता है।',
    ],
  },
  'srv-voter-shift': {
    displayTitle: 'Voter ID Correction / Address Shifting (Form 8)',
    displayTitleHi: 'वोटर आईडी पता बदलाव / शिफ्टिंग (फ़ॉर्म 8)',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'Existing Voter ID (EPIC) Number or Card Copy',
      'Aadhaar Card',
      'Supporting Proof for Name/DOB/Address Change (Electricity Bill / Marksheet / Rent Agreement)',
    ],
    requiredDocumentsHi: [
      'पुराने वोटर कार्ड का नंबर (EPIC) या कॉपी',
      'आधार कार्ड',
      'नए पते का प्रमाण (बिजली बिल / किरायानामा / आधार कार्ड)',
    ],
    importantDetails: [
      'Team files Form 8 within 12–24 hours.',
      'ERO/BLO verification takes 15–30 working days.',
      'Updated e-EPIC can be downloaded online immediately after approval.',
    ],
    importantDetailsHi: [
      'हमारी टीम 12–24 घंटों में पता बदलने का फ़ॉर्म 8 जमा करती है।',
      'ERO/BLO जांच में 15–30 कार्य दिवस लगते हैं।',
      'मंजूरी के बाद नया डिजिटल e-EPIC तुरंत डाउनलोड कर सकते हैं।',
    ],
  },
  'srv-voter-duplicate': {
    displayTitle: 'Duplicate / Replacement Voter Card',
    displayTitleHi: 'डुप्लिकेट / नया PVC वोटर कार्ड',
    mandatoryLine: '2 documents are mandatory for this service',
    requiredDocuments: [
      'Existing Voter ID (EPIC) Number',
      'Aadhaar Card',
    ],
    requiredDocumentsHi: [
      'मौजूदा वोटर कार्ड (EPIC) नंबर',
      'आधार कार्ड',
    ],
    importantDetails: [
      'Request processed within 12–24 hours.',
      'Replacement PVC Voter Card is dispatched by post within 20–35 days.',
    ],
    importantDetailsHi: [
      'आवेदन 12–24 घंटों में प्रोसेस किया जाता है।',
      'नया PVC वोटर कार्ड 20–35 दिनों में डाक से आपके पते पर आता है।',
    ],
  },
  'srv-voter-download': {
    displayTitle: 'e-EPIC Digital Voter Card Download',
    displayTitleHi: 'डिजिटल वोटर कार्ड (e-EPIC) डाउनलोड',
    mandatoryLine: '2 documents are mandatory for this service',
    requiredDocuments: [
      'Voter ID (EPIC) Number or Form Reference Number',
      'Mobile Number linked with Voter ID (for OTP)',
    ],
    requiredDocumentsHi: [
      'वोटर आईडी (EPIC) नंबर या आवेदन रेफ़रेंस नंबर',
      'वोटर आईडी से जुड़ा मोबाइल नंबर (OTP के लिए)',
    ],
    importantDetails: [
      'Completed within 2–6 hours.',
      'Official digital Voter ID PDF delivered the same day.',
    ],
    importantDetailsHi: [
      'यह काम 2–6 घंटों में पूरा किया जाता है।',
      'असली डिजिटल वोटर कार्ड PDF उसी दिन भेज दिया जाता है।',
    ],
  },

  // C. Passport Services
  'srv-pass-new': {
    displayTitle: 'Fresh Passport Application',
    displayTitleHi: 'नया पासपोर्ट आवेदन',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'Aadhaar Card (Current Address Proof)',
      '10th Marksheet (for ECNR & Date of Birth Proof)',
      'PAN Card or Voter ID (Additional Identity Proof)',
    ],
    requiredDocumentsHi: [
      'आधार कार्ड (मौजूदा पते का प्रमाण)',
      '10वीं की मार्कशीट (जन्मतिथि और ECNR के लिए)',
      'पैन कार्ड या वोटर आईडी (अतिरिक्त पहचान पत्र)',
    ],
    importantDetails: [
      'Form filling and PSK/POPSK appointment booking completed within 24 hours.',
      'Customer must visit the Passport Seva Kendra (PSK) on the booked date with original documents.',
      'Police verification and passport dispatch typically take 15–30 days after PSK visit.',
    ],
    importantDetailsHi: [
      'फ़ॉर्म भरने और पासपोर्ट केंद्र (PSK) की अपॉइंटमेंट बुकिंग 24 घंटे में पूरी हो जाती है।',
      'तय तारीख पर असली कागज़ात के साथ पासपोर्ट केंद्र (PSK) जाना ज़रूरी होता है।',
      'पुलिस जांच और पासपोर्ट घर आने में PSK विजिट के बाद लगभग 15–30 दिन लगते हैं।',
    ],
  },
  'srv-pass-reissue': {
    displayTitle: 'Passport Reissue / Renewal',
    displayTitleHi: 'पासपोर्ट नवीनीकरण / दोबारा जारी',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'Old Passport (First & Last Pages Copy)',
      'Aadhaar Card',
      '10th Marksheet or PAN Card (if any detail update is required)',
    ],
    requiredDocumentsHi: [
      'पुराना पासपोर्ट (पहले और आखिरी पन्ने की कॉपी)',
      'आधार कार्ड',
      '10वीं मार्कशीट या पैन कार्ड (अगर कोई जानकारी सुधारनी है)',
    ],
    importantDetails: [
      'Application and PSK slot booked within 24 hours.',
      'Physical visit to PSK is mandatory for biometrics.',
      'Reissued passport arrives via Speed Post in 10–25 days.',
    ],
    importantDetailsHi: [
      'आवेदन और PSK स्लॉट 24 घंटों में बुक कर दिया जाता है।',
      'फिंगरप्रिंट/बायोमेट्रिक के लिए पासपोर्ट केंद्र (PSK) जाना अनिवार्य है।',
      'नया पासपोर्ट स्पीड पोस्ट द्वारा 10–25 दिनों में पहुँच जाता है।',
    ],
  },
  'srv-pass-appt': {
    displayTitle: 'PSK / POPSK Appointment Assistance',
    displayTitleHi: 'पासपोर्ट केंद्र (PSK) अपॉइंटमेंट बुकिंग',
    mandatoryLine: '2 documents are mandatory for this service',
    requiredDocuments: [
      'Aadhaar Card',
      'Existing ARN / Application Reference Number (if already registered)',
    ],
    requiredDocumentsHi: [
      'आधार कार्ड',
      'मौजूदा ARN / आवेदन रेफ़रेंस नंबर (अगर पहले रजिस्टर किया है)',
    ],
    importantDetails: [
      'Earliest available PSK/POPSK slot booked within 12–24 hours.',
      'Appointment receipt PDF shared immediately after confirmation.',
    ],
    importantDetailsHi: [
      'सबसे नज़दीकी उपलब्ध PSK/POPSK तारीख 12–24 घंटों में बुक की जाती है।',
      'बुकिंग होते ही अपॉइंटमेंट रसीद PDF तुरंत भेज दी जाती है।',
    ],
  },

  // D. PF / EPFO Services
  'srv-pf-withdrawal': {
    displayTitle: 'EPF Withdrawal Claim Assistance',
    displayTitleHi: 'PF पैसा निकालने (Withdrawal) में मदद',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'Active UAN Number & Password',
      'Aadhaar Card (linked with UAN & active mobile)',
      'Bank Passbook Copy or Cancelled Cheque (matching UAN name)',
    ],
    requiredDocumentsHi: [
      'चालू UAN नंबर और पासवर्ड',
      'आधार कार्ड (UAN और चालू मोबाइल नंबर से जुड़ा हो)',
      'बैंक पासबुक की फोटो या कैंसल्ड चेक (UAN वाले नाम से मिलता हो)',
    ],
    importantDetails: [
      'Claim filed online within 12–24 hours.',
      'EPFO field office settlement typically takes 7–20 working days.',
      'Claim amount is credited directly to your linked bank account by EPFO.',
    ],
    importantDetailsHi: [
      'ऑनलाइन PF क्लेम 12–24 घंटों में जमा किया जाता है।',
      'EPFO विभाग से निपटारे में सामान्यतः 7–20 कार्य दिवस लगते हैं।',
      'क्लेम की राशि सीधे आपके जुड़े हुए बैंक खाते में EPFO द्वारा भेजी जाती है।',
    ],
  },
  'srv-pf-kyc': {
    displayTitle: 'PF KYC Update & Seeding',
    displayTitleHi: 'PF KYC अपडेट और लिंकिंग',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'UAN Number',
      'Aadhaar Card & PAN Card',
      'Bank Account Number with IFSC Code',
    ],
    requiredDocumentsHi: [
      'UAN नंबर',
      'आधार कार्ड और पैन कार्ड',
      'बैंक खाता नंबर और IFSC कोड',
    ],
    importantDetails: [
      'KYC seeding submitted within 12–24 hours.',
      'Bank/UIDAI verification completes in 3–7 days, followed by employer approval.',
    ],
    importantDetailsHi: [
      'KYC अपडेट 12–24 घंटों में सबमिट किया जाता है।',
      'बैंक/आधार जांच 3–7 दिनों में होती है, फिर कंपनी (Employer) की मंजूरी मिलती है।',
    ],
  },
  'srv-pf-uan': {
    displayTitle: 'UAN Activation & Member Support',
    displayTitleHi: 'UAN एक्टिवेशन और पासबुक सहायता',
    mandatoryLine: '2 documents are mandatory for this service',
    requiredDocuments: [
      'UAN Number or PF Member ID',
      'Aadhaar Card (linked with mobile number)',
    ],
    requiredDocumentsHi: [
      'UAN नंबर या PF मेंबर आईडी',
      'आधार कार्ड (मोबाइल नंबर से जुड़ा हुआ)',
    ],
    importantDetails: [
      'Completed within 4–12 hours.',
      'Temporary UAN password and passbook access guide shared immediately.',
    ],
    importantDetailsHi: [
      'यह काम 4–12 घंटों में पूरा हो जाता है।',
      'नया अस्थायी UAN पासवर्ड और पासबुक देखने की जानकारी तुरंत दी जाती है।',
    ],
  },

  // E. GST Services
  'srv-gst-reg': {
    displayTitle: 'New GST Registration',
    displayTitleHi: 'नया GST रजिस्ट्रेशन',
    mandatoryLine: '4 documents are mandatory for this service',
    requiredDocuments: [
      "Proprietor's PAN Card & Aadhaar Card",
      '1 Passport-Size Photo of Proprietor',
      'Business Address Proof (Latest Electricity Bill / Property Tax Receipt)',
      'Rent Agreement & NOC (if business premises are rented)',
    ],
    requiredDocumentsHi: [
      'मालिक का पैन कार्ड और आधार कार्ड',
      'मालिक की 1 पासपोर्ट साइज फोटो',
      'दुकान/व्यापार के पते का प्रमाण (ताज़ा बिजली बिल / प्रॉपर्टी टैक्स रसीद)',
      'किरायानामा और NOC (अगर जगह किराए की है)',
    ],
    importantDetails: [
      'Application filed on GST portal within 24 hours; ARN generated immediately.',
      'Aadhaar authentication must be completed by applicant via link.',
      'GSTIN Certificate is typically approved within 7–15 working days.',
    ],
    importantDetailsHi: [
      'GST पोर्टल पर आवेदन 24 घंटों में भरकर ARN नंबर दे दिया जाता है।',
      'आवेदक को आए हुए लिंक से आधार सत्यापन पूरा करना होता है।',
      'GST सर्टिफिकेट सामान्यतः 7–15 कार्य दिवसों में मंजूर हो जाता है।',
    ],
  },
  'srv-gst-return': {
    displayTitle: 'GST Return Filing Support',
    displayTitleHi: 'GST रिटर्न फाइलिंग सहायता',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'GSTIN Number & Portal Login Credentials',
      'Monthly/Quarterly Sales & Purchase Invoices Summary',
      'Bank Statement (if required for reconciliation)',
    ],
    requiredDocumentsHi: [
      'GST नंबर (GSTIN) और पोर्टल लॉगिन जानकारी',
      'मासिक/तिमाही बिक्री और खरीद बिलों का विवरण',
      'बैंक स्टेटमेंट (अगर मिलान के लिए ज़रूरी हो)',
    ],
    importantDetails: [
      'Returns prepared and filed within 24–48 hours of receiving data.',
      'Official filing acknowledgment (ARN) shared immediately.',
    ],
    importantDetailsHi: [
      'बिल विवरण मिलने के 24–48 घंटों में रिटर्न तैयार कर दाखिल किया जाता है।',
      'दाखिल होते ही आधिकारिक पावती (ARN) तुरंत साझा की जाती है।',
    ],
  },
  'srv-gst-amendment': {
    displayTitle: 'GST Registration Amendment',
    displayTitleHi: 'GST जानकारी सुधार / अपडेट',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'GSTIN Certificate & Portal Login',
      'Aadhaar Card & PAN Card',
      'Proof of Change (New Address Electricity Bill / Rent Agreement / Updated Details)',
    ],
    requiredDocumentsHi: [
      'GST सर्टिफिकेट और पोर्टल लॉगिन',
      'आधार कार्ड और पैन कार्ड',
      'बदलाव का प्रमाण (नए पते का बिजली बिल / किरायानामा / नई जानकारी)',
    ],
    importantDetails: [
      'Core/Non-core amendment filed within 24 hours.',
      'Non-core updates reflect within 1–3 days; core updates take 7–15 working days.',
    ],
    importantDetailsHi: [
      'सुधार आवेदन 24 घंटों में जमा किया जाता है।',
      'सामान्य बदलाव 1–3 दिनों में और मुख्य बदलाव 7–15 कार्य दिवसों में अपडेट होते हैं।',
    ],
  },
  'srv-gst-cert': {
    displayTitle: 'GST Certificate Download',
    displayTitleHi: 'GST सर्टिफिकेट डाउनलोड',
    mandatoryLine: '2 documents are mandatory for this service',
    requiredDocuments: [
      'GSTIN Number',
      'Registered Mobile/Email OTP or Portal Login',
    ],
    requiredDocumentsHi: [
      'GST नंबर (GSTIN)',
      'रजिस्टर्ड मोबाइल/ईमेल OTP या पोर्टल लॉगिन',
    ],
    importantDetails: [
      'Completed within 2–6 hours.',
      'Official Form GST REG-06 PDF delivered immediately.',
    ],
    importantDetailsHi: [
      'यह काम 2–6 घंटों में पूरा हो जाता है।',
      'असली GST REG-06 सर्टिफिकेट PDF तुरंत भेज दिया जाता है।',
    ],
  },
};
