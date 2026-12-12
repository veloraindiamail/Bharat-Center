export interface ServiceDetailContent {
  displayTitle: string;
  mandatoryLine: string;
  requiredDocuments: string[];
  importantDetails: string[];
}

export const OTP_COORDINATION_NOTICE =
  'Some portal steps may require a customer-side verification OTP or phone call. Bharat Center never asks for bank OTPs, UPI PINs, card PINs, or unrelated account passwords.';

export const SERVICE_DETAIL_CONTENT: Record<string, ServiceDetailContent> = {
  // A. PAN Card Services
  'srv-pan-new': {
    displayTitle: 'Apply New PAN Card',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'Aadhaar Card',
      'Age / DOB Proof (10th Marksheet / 12th Marksheet / Birth Certificate / Ayushman Card / ABHA Card / Any 1 Valid Govt. ID)',
      '1 Recent Passport-Size Photo & Clear Signature on Blank White Paper',
    ],
    importantDetails: [
      'Our team completes form submission within 12–24 working hours.',
      'Digital e-PAN PDF is delivered to your email/dashboard within 3–7 working days.',
      'Complete PAN card processing takes approx. 7–30 days.',
      'Once approved, your physical PAN card is dispatched via India Post to your registered address.',
    ],
  },
  'srv-pan-correction': {
    displayTitle: 'Correction / Update PAN',
    mandatoryLine: '4 documents are mandatory for this service',
    requiredDocuments: [
      'Copy of Existing PAN Card (or PAN Number)',
      'Aadhaar Card',
      'Valid Proof for Correction (10th Marksheet / Marriage Certificate / Gazette / ID Proof)',
      '1 Passport-Size Photo & Clear Signature on Blank Paper',
    ],
    importantDetails: [
      'Team reviews and submits your correction request within 12–24 hours.',
      'Updated e-PAN PDF is generated in 5–10 working days after department verification.',
      'Physical updated PAN card takes approx. 15–30 days to reach your address by post.',
    ],
  },
  'srv-pan-reprint': {
    displayTitle: 'Reprint / Lost PAN Card',
    mandatoryLine: '2 documents are mandatory for this service',
    requiredDocuments: [
      'Existing PAN Card Copy or Exact PAN Number',
      'Aadhaar Card (for address & identity verification)',
    ],
    importantDetails: [
      'Reprint order is processed by our team within 12–24 hours.',
      'Duplicate physical PAN card is dispatched to your Aadhaar-linked address within 7–20 working days.',
      'No details are changed in a reprint request.',
    ],
  },
  'srv-pan-download': {
    displayTitle: 'Instant e-PAN Download',
    mandatoryLine: '2 details/documents are mandatory for this service',
    requiredDocuments: [
      'Aadhaar Card (must be linked with an active mobile number for OTP)',
      'Existing PAN Number (if already allotted)',
    ],
    importantDetails: [
      'Assistance is completed within 2–6 hours.',
      'Official password-protected e-PAN PDF is delivered directly on the same day once OTP verification is completed.',
    ],
  },

  // B. Voter ID Services
  'srv-voter-new': {
    displayTitle: 'New Voter Registration (Form 6)',
    mandatoryLine: '4 documents are mandatory for this service',
    requiredDocuments: [
      'Aadhaar Card (Identity & Address Proof)',
      'Age Proof (10th Marksheet / Birth Certificate / Passport)',
      '1 Recent Passport-Size Photo',
      "Family Member's EPIC Number (optional/helpful for faster BLO verification)",
    ],
    importantDetails: [
      'Application submitted within 12–24 hours.',
      'BLO field verification takes 15–30 days as per Election Commission schedule.',
      'Digital e-EPIC becomes downloadable once approved; physical PVC Voter Card arrives by post in 30–45 days.',
    ],
  },
  'srv-voter-correction': {
    displayTitle: 'Voter ID Correction (Form 8)',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'Existing Voter ID (EPIC) Number or Card Copy',
      'Aadhaar Card',
      'Supporting Proof for Name/DOB/Address Change (Electricity Bill / Marksheet / Rent Agreement)',
    ],
    importantDetails: [
      'Team files Form 8 within 12–24 hours.',
      'ERO/BLO verification takes 15–30 working days.',
      'Updated e-EPIC can be downloaded online immediately after approval.',
    ],
  },
  'srv-voter-shift': {
    displayTitle: 'Voter ID Correction / Address Shifting (Form 8)',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'Existing Voter ID (EPIC) Number or Card Copy',
      'Aadhaar Card',
      'Supporting Proof for Name/DOB/Address Change (Electricity Bill / Marksheet / Rent Agreement)',
    ],
    importantDetails: [
      'Team files Form 8 within 12–24 hours.',
      'ERO/BLO verification takes 15–30 working days.',
      'Updated e-EPIC can be downloaded online immediately after approval.',
    ],
  },
  'srv-voter-duplicate': {
    displayTitle: 'Duplicate / Replacement Voter Card',
    mandatoryLine: '2 documents are mandatory for this service',
    requiredDocuments: [
      'Existing Voter ID (EPIC) Number',
      'Aadhaar Card',
    ],
    importantDetails: [
      'Request processed within 12–24 hours.',
      'Replacement PVC Voter Card is dispatched by post within 20–35 days.',
    ],
  },
  'srv-voter-download': {
    displayTitle: 'e-EPIC Digital Voter Card Download',
    mandatoryLine: '2 documents are mandatory for this service',
    requiredDocuments: [
      'Voter ID (EPIC) Number or Form Reference Number',
      'Mobile Number linked with Voter ID (for OTP)',
    ],
    importantDetails: [
      'Completed within 2–6 hours.',
      'Official digital Voter ID PDF delivered the same day.',
    ],
  },

  // C. Passport Services
  'srv-pass-new': {
    displayTitle: 'Fresh Passport Application',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'Aadhaar Card (Current Address Proof)',
      '10th Marksheet (for ECNR & Date of Birth Proof)',
      'PAN Card or Voter ID (Additional Identity Proof)',
    ],
    importantDetails: [
      'Form filling and PSK/POPSK appointment booking completed within 24 hours.',
      'Customer must visit the Passport Seva Kendra (PSK) on the booked date with original documents.',
      'Police verification and passport dispatch typically take 15–30 days after PSK visit.',
    ],
  },
  'srv-pass-reissue': {
    displayTitle: 'Passport Reissue / Renewal',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'Old Passport (First & Last Pages Copy)',
      'Aadhaar Card',
      '10th Marksheet or PAN Card (if any detail update is required)',
    ],
    importantDetails: [
      'Application and PSK slot booked within 24 hours.',
      'Physical visit to PSK is mandatory for biometrics.',
      'Reissued passport arrives via Speed Post in 10–25 days.',
    ],
  },
  'srv-pass-appt': {
    displayTitle: 'PSK / POPSK Appointment Assistance',
    mandatoryLine: '2 documents are mandatory for this service',
    requiredDocuments: [
      'Aadhaar Card',
      'Existing ARN / Application Reference Number (if already registered)',
    ],
    importantDetails: [
      'Earliest available PSK/POPSK slot booked within 12–24 hours.',
      'Appointment receipt PDF shared immediately after confirmation.',
    ],
  },

  // D. PF / EPFO Services
  'srv-pf-withdrawal': {
    displayTitle: 'EPF Withdrawal Claim Assistance',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'Active UAN Number & Password',
      'Aadhaar Card (linked with UAN & active mobile)',
      'Bank Passbook Copy or Cancelled Cheque (matching UAN name)',
    ],
    importantDetails: [
      'Claim filed online within 12–24 hours.',
      'EPFO field office settlement typically takes 7–20 working days.',
      'Claim amount is credited directly to your linked bank account by EPFO.',
    ],
  },
  'srv-pf-kyc': {
    displayTitle: 'PF KYC Update & Seeding',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'UAN Number',
      'Aadhaar Card & PAN Card',
      'Bank Account Number with IFSC Code',
    ],
    importantDetails: [
      'KYC seeding submitted within 12–24 hours.',
      'Bank/UIDAI verification completes in 3–7 days, followed by employer approval.',
    ],
  },
  'srv-pf-uan': {
    displayTitle: 'UAN Activation & Member Support',
    mandatoryLine: '2 documents are mandatory for this service',
    requiredDocuments: [
      'UAN Number or PF Member ID',
      'Aadhaar Card (linked with mobile number)',
    ],
    importantDetails: [
      'Completed within 4–12 hours.',
      'Temporary UAN password and passbook access guide shared immediately.',
    ],
  },

  // E. GST Services
  'srv-gst-reg': {
    displayTitle: 'New GST Registration',
    mandatoryLine: '4 documents are mandatory for this service',
    requiredDocuments: [
      "Proprietor's PAN Card & Aadhaar Card",
      '1 Passport-Size Photo of Proprietor',
      'Business Address Proof (Latest Electricity Bill / Property Tax Receipt)',
      'Rent Agreement & NOC (if business premises are rented)',
    ],
    importantDetails: [
      'Application filed on GST portal within 24 hours; ARN generated immediately.',
      'Aadhaar authentication must be completed by applicant via link.',
      'GSTIN Certificate is typically approved within 7–15 working days.',
    ],
  },
  'srv-gst-return': {
    displayTitle: 'GST Return Filing Support',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'GSTIN Number & Portal Login Credentials',
      'Monthly/Quarterly Sales & Purchase Invoices Summary',
      'Bank Statement (if required for reconciliation)',
    ],
    importantDetails: [
      'Returns prepared and filed within 24–48 hours of receiving data.',
      'Official filing acknowledgment (ARN) shared immediately.',
    ],
  },
  'srv-gst-amendment': {
    displayTitle: 'GST Registration Amendment',
    mandatoryLine: '3 documents are mandatory for this service',
    requiredDocuments: [
      'GSTIN Certificate & Portal Login',
      'Aadhaar Card & PAN Card',
      'Proof of Change (New Address Electricity Bill / Rent Agreement / Updated Details)',
    ],
    importantDetails: [
      'Core/Non-core amendment filed within 24 hours.',
      'Non-core updates reflect within 1–3 days; core updates take 7–15 working days.',
    ],
  },
  'srv-gst-cert': {
    displayTitle: 'GST Certificate Download',
    mandatoryLine: '2 documents are mandatory for this service',
    requiredDocuments: [
      'GSTIN Number',
      'Registered Mobile/Email OTP or Portal Login',
    ],
    importantDetails: [
      'Completed within 2–6 hours.',
      'Official Form GST REG-06 PDF delivered immediately.',
    ],
  },
};
