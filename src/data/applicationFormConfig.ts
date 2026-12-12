export interface UploadSlotConfig {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
}

export interface AdditionalFieldConfig {
  id: string;
  label: string;
  required: boolean;
  type?: 'text' | 'tel' | 'email' | 'password' | 'select';
  placeholder?: string;
  options?: string[];
}

export interface ServiceApplicationFormConfig {
  pageTitle: string;
  uploads: UploadSlotConfig[];
  fields: AdditionalFieldConfig[];
}

export const APPLICATION_NOTE_BULLETS: string[] = [
  'If customer-side OTP verification is required during portal submission, our team will call you on your registered mobile number.',
  'Please ensure all uploaded documents and photos are clear and readable to avoid processing delays.',
  'Bharat Center never asks for bank OTPs, UPI PINs, or passwords.',
];

export const SERVICE_APPLICATION_FORM_CONFIG: Record<string, ServiceApplicationFormConfig> = {
  // A. PAN Card Services
  'srv-pan-new': {
    pageTitle: 'New PAN Card Apply',
    uploads: [
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {id: 'photo', label: 'Upload Passport Size Photo', hint: 'JPG, PNG'},
      {id: 'signature', label: 'Upload Signature on Blank Paper', hint: 'JPG, PNG'},
      {id: 'dob-proof', label: 'Upload 1 Govt. Document (DOB/Age Proof)', hint: 'JPG, PNG, PDF'},
    ],
    fields: [
      {
        id: 'mobile',
        label: 'Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter 10-digit mobile number',
      },
      {
        id: 'mothers-name',
        label: "Mother's Name",
        required: true,
        type: 'text',
        placeholder: "Enter mother's full name",
      },
    ],
  },
  'srv-pan-correction': {
    pageTitle: 'Correction / Update PAN Apply',
    uploads: [
      {id: 'existing-pan', label: 'Upload Existing PAN Copy', hint: 'JPG, PNG, PDF'},
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {id: 'correction-proof', label: 'Upload Correction Proof Document', hint: 'JPG, PNG, PDF'},
      {id: 'photo-sign', label: 'Upload Photo & Signature', hint: 'JPG, PNG, PDF'},
    ],
    fields: [
      {
        id: 'pan-number',
        label: 'PAN Number',
        required: true,
        type: 'text',
        placeholder: 'e.g., ABCDE1234F',
      },
      {
        id: 'mobile',
        label: 'Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter 10-digit mobile number',
      },
      {
        id: 'field-to-update',
        label: 'Field to Update (Name/DOB/Father/Photo)',
        required: true,
        type: 'text',
        placeholder: 'Specify field(s) & corrected value',
      },
    ],
  },
  'srv-pan-reprint': {
    pageTitle: 'Reprint / Lost PAN Card Apply',
    uploads: [
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {id: 'old-pan', label: 'Upload Old PAN Copy (Optional)', optional: true, hint: 'JPG, PNG, PDF'},
    ],
    fields: [
      {
        id: 'pan-number',
        label: 'PAN Number',
        required: true,
        type: 'text',
        placeholder: 'e.g., ABCDE1234F',
      },
      {
        id: 'mobile',
        label: 'Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter 10-digit mobile number',
      },
    ],
  },
  'srv-pan-download': {
    pageTitle: 'Instant e-PAN Download Apply',
    uploads: [
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {id: 'pan-copy', label: 'Upload PAN Copy (Optional)', optional: true, hint: 'JPG, PNG, PDF'},
    ],
    fields: [
      {
        id: 'aadhaar-mobile',
        label: 'Aadhaar-Linked Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter Aadhaar-linked mobile number',
      },
      {
        id: 'pan-number',
        label: 'PAN Number (if known)',
        required: false,
        type: 'text',
        placeholder: 'Optional 10-character PAN',
      },
    ],
  },

  // B. Voter ID Services
  'srv-voter-new': {
    pageTitle: 'New Voter Registration (Form 6) Apply',
    uploads: [
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {id: 'age-proof', label: 'Upload Age Proof (10th/Birth Cert.)', hint: 'JPG, PNG, PDF'},
      {id: 'photo', label: 'Upload Passport Size Photo', hint: 'JPG, PNG'},
    ],
    fields: [
      {
        id: 'mobile',
        label: 'Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter 10-digit mobile number',
      },
      {
        id: 'relative-name',
        label: "Relative's Name (Father/Mother/Spouse)",
        required: true,
        type: 'text',
        placeholder: 'Enter full name of relative',
      },
      {
        id: 'family-epic',
        label: 'Family Member EPIC No. (Optional)',
        required: false,
        type: 'text',
        placeholder: 'Optional EPIC number',
      },
    ],
  },
  'srv-voter-correction': {
    pageTitle: 'Voter ID Correction (Form 8) Apply',
    uploads: [
      {id: 'existing-voter', label: 'Upload Existing Voter ID', hint: 'JPG, PNG, PDF'},
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {id: 'supporting-proof', label: 'Upload Supporting Proof', hint: 'JPG, PNG, PDF'},
    ],
    fields: [
      {
        id: 'epic-number',
        label: 'Voter ID (EPIC) Number',
        required: true,
        type: 'text',
        placeholder: 'e.g., ABC1234567',
      },
      {
        id: 'mobile',
        label: 'Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter 10-digit mobile number',
      },
      {
        id: 'details-to-update',
        label: 'Details to Update',
        required: true,
        type: 'text',
        placeholder: 'Name, DOB, Address, or Photo details',
      },
    ],
  },
  'srv-voter-shift': {
    pageTitle: 'Voter ID Correction / Shifting (Form 8) Apply',
    uploads: [
      {id: 'existing-voter', label: 'Upload Existing Voter ID', hint: 'JPG, PNG, PDF'},
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {id: 'supporting-proof', label: 'Upload Supporting Proof', hint: 'JPG, PNG, PDF'},
    ],
    fields: [
      {
        id: 'epic-number',
        label: 'Voter ID (EPIC) Number',
        required: true,
        type: 'text',
        placeholder: 'e.g., ABC1234567',
      },
      {
        id: 'mobile',
        label: 'Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter 10-digit mobile number',
      },
      {
        id: 'details-to-update',
        label: 'Details to Update',
        required: true,
        type: 'text',
        placeholder: 'New address or fields to update',
      },
    ],
  },
  'srv-voter-duplicate': {
    pageTitle: 'Duplicate / Replacement Voter Card Apply',
    uploads: [
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {id: 'old-voter', label: 'Upload Old Voter ID Copy (Optional)', optional: true, hint: 'JPG, PNG, PDF'},
    ],
    fields: [
      {
        id: 'epic-number',
        label: 'Voter ID (EPIC) Number',
        required: true,
        type: 'text',
        placeholder: 'e.g., ABC1234567',
      },
      {
        id: 'mobile',
        label: 'Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter 10-digit mobile number',
      },
    ],
  },
  'srv-voter-download': {
    pageTitle: 'e-EPIC Digital Voter Card Download Apply',
    uploads: [
      {id: 'id-copy', label: 'Upload Aadhaar or Voter ID Copy', hint: 'JPG, PNG, PDF'},
    ],
    fields: [
      {
        id: 'epic-ref',
        label: 'EPIC / Reference Number',
        required: true,
        type: 'text',
        placeholder: 'Enter EPIC or Form reference number',
      },
      {
        id: 'linked-mobile',
        label: 'Linked Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter mobile linked with Voter ID',
      },
    ],
  },

  // C. Passport Services
  'srv-pass-new': {
    pageTitle: 'Fresh Passport Application Apply',
    uploads: [
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {id: 'marksheet', label: 'Upload 10th Marksheet (DOB/ECNR)', hint: 'JPG, PNG, PDF'},
      {id: 'secondary-id', label: 'Upload PAN Card / Voter ID', hint: 'JPG, PNG, PDF'},
    ],
    fields: [
      {
        id: 'mobile',
        label: 'Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter 10-digit mobile number',
      },
      {
        id: 'email',
        label: 'Email ID',
        required: true,
        type: 'email',
        placeholder: 'name@example.com',
      },
      {
        id: 'psk-city',
        label: 'Preferred PSK City',
        required: true,
        type: 'text',
        placeholder: 'e.g., Lucknow, Delhi, Mumbai',
      },
      {
        id: 'marital-status',
        label: 'Marital Status',
        required: true,
        type: 'select',
        options: ['Single', 'Married', 'Divorced', 'Widow / Widower'],
      },
    ],
  },
  'srv-pass-reissue': {
    pageTitle: 'Passport Reissue / Renewal Apply',
    uploads: [
      {id: 'old-passport', label: 'Upload Old Passport (Front & Back)', hint: 'JPG, PNG, PDF'},
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {
        id: 'supporting-proof',
        label: 'Upload Supporting Proof (if updating)',
        optional: true,
        hint: 'JPG, PNG, PDF',
      },
    ],
    fields: [
      {
        id: 'old-passport-no',
        label: 'Old Passport Number',
        required: true,
        type: 'text',
        placeholder: 'e.g., Z1234567',
      },
      {
        id: 'mobile',
        label: 'Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter 10-digit mobile number',
      },
      {
        id: 'email',
        label: 'Email ID',
        required: true,
        type: 'email',
        placeholder: 'name@example.com',
      },
      {
        id: 'psk-city',
        label: 'Preferred PSK City',
        required: true,
        type: 'text',
        placeholder: 'e.g., Lucknow, Pune, Jaipur',
      },
    ],
  },
  'srv-pass-appt': {
    pageTitle: 'PSK / POPSK Appointment Assistance Apply',
    uploads: [
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {
        id: 'arn-receipt',
        label: 'Upload ARN Receipt (if available)',
        optional: true,
        hint: 'JPG, PNG, PDF',
      },
    ],
    fields: [
      {
        id: 'mobile',
        label: 'Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter 10-digit mobile number',
      },
      {
        id: 'preferred-city-date',
        label: 'Preferred City & Date',
        required: true,
        type: 'text',
        placeholder: 'e.g., Lucknow · Next week',
      },
    ],
  },

  // D. PF / EPFO Services
  'srv-pf-withdrawal': {
    pageTitle: 'EPF Withdrawal Claim Apply',
    uploads: [
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {id: 'pan', label: 'Upload PAN Card', hint: 'JPG, PNG, PDF'},
      {id: 'bank-proof', label: 'Upload Bank Passbook / Cancelled Cheque', hint: 'JPG, PNG, PDF'},
    ],
    fields: [
      {
        id: 'uan-number',
        label: 'UAN Number',
        required: true,
        type: 'text',
        placeholder: 'Enter 12-digit UAN',
      },
      {
        id: 'uan-password',
        label: 'UAN Password',
        required: true,
        type: 'password',
        placeholder: 'Enter EPFO member portal password',
      },
      {
        id: 'linked-mobile',
        label: 'Linked Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter UAN-linked mobile number',
      },
      {
        id: 'claim-type',
        label: 'Claim Type (Full / Advance)',
        required: true,
        type: 'select',
        options: ['Full Settlement (Form 19 / 10C)', 'PF Advance (Form 31)'],
      },
    ],
  },
  'srv-pf-kyc': {
    pageTitle: 'PF KYC Update & Seeding Apply',
    uploads: [
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {id: 'pan', label: 'Upload PAN Card', hint: 'JPG, PNG, PDF'},
      {id: 'bank-proof', label: 'Upload Bank Passbook / Cheque', hint: 'JPG, PNG, PDF'},
    ],
    fields: [
      {
        id: 'uan-number',
        label: 'UAN Number',
        required: true,
        type: 'text',
        placeholder: 'Enter 12-digit UAN',
      },
      {
        id: 'linked-mobile',
        label: 'Linked Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter UAN-linked mobile number',
      },
      {
        id: 'bank-ifsc',
        label: 'Bank Account No. & IFSC',
        required: true,
        type: 'text',
        placeholder: 'Account Number & 11-char IFSC',
      },
    ],
  },
  'srv-pf-uan': {
    pageTitle: 'UAN Activation & Member Support Apply',
    uploads: [
      {id: 'aadhaar', label: 'Upload Aadhaar', hint: 'JPG, PNG, PDF'},
      {
        id: 'salary-slip',
        label: 'Upload Salary Slip / PF ID (Optional)',
        optional: true,
        hint: 'JPG, PNG, PDF',
      },
    ],
    fields: [
      {
        id: 'uan-member-id',
        label: 'UAN / Member ID',
        required: true,
        type: 'text',
        placeholder: 'Enter 12-digit UAN or PF Member ID',
      },
      {
        id: 'aadhaar-mobile',
        label: 'Aadhaar-Linked Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter Aadhaar-linked mobile number',
      },
    ],
  },

  // E. GST Services
  'srv-gst-reg': {
    pageTitle: 'New GST Registration Apply',
    uploads: [
      {id: 'prop-pan', label: 'Upload Proprietor PAN', hint: 'JPG, PNG, PDF'},
      {id: 'prop-aadhaar', label: 'Upload Proprietor Aadhaar', hint: 'JPG, PNG, PDF'},
      {id: 'prop-photo', label: 'Upload Proprietor Photo', hint: 'JPG, PNG'},
      {id: 'business-address', label: 'Upload Electricity Bill / Rent Agreement', hint: 'JPG, PNG, PDF'},
    ],
    fields: [
      {
        id: 'trade-name',
        label: 'Trade / Business Name',
        required: true,
        type: 'text',
        placeholder: 'Enter legal / trade name',
      },
      {
        id: 'mobile',
        label: 'Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter 10-digit mobile number',
      },
      {
        id: 'email',
        label: 'Email ID',
        required: true,
        type: 'email',
        placeholder: 'business@example.com',
      },
      {
        id: 'nature-business',
        label: 'Nature of Business',
        required: true,
        type: 'text',
        placeholder: 'e.g., Retail Trading, Services, Manufacturing',
      },
    ],
  },
  'srv-gst-return': {
    pageTitle: 'GST Return Filing Support Apply',
    uploads: [
      {id: 'invoices', label: 'Upload Sales & Purchase Summary', hint: 'JPG, PNG, PDF'},
      {
        id: 'bank-stmt',
        label: 'Upload Bank Statement (Optional)',
        optional: true,
        hint: 'JPG, PNG, PDF',
      },
    ],
    fields: [
      {
        id: 'gstin',
        label: 'GSTIN Number',
        required: true,
        type: 'text',
        placeholder: 'Enter 15-character GSTIN',
      },
      {
        id: 'gst-username',
        label: 'GST Portal Username',
        required: true,
        type: 'text',
        placeholder: 'Enter GST portal username',
      },
      {
        id: 'mobile',
        label: 'Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter registered mobile number',
      },
      {
        id: 'return-period',
        label: 'Return Period (Month/Quarter)',
        required: true,
        type: 'text',
        placeholder: 'e.g., Nov 2026 / Q3 FY26-27',
      },
    ],
  },
  'srv-gst-amendment': {
    pageTitle: 'GST Registration Amendment Apply',
    uploads: [
      {id: 'gst-cert', label: 'Upload GST Certificate', hint: 'JPG, PNG, PDF'},
      {id: 'aadhaar-pan', label: 'Upload Aadhaar & PAN', hint: 'JPG, PNG, PDF'},
      {id: 'proof-change', label: 'Upload Proof of Change', hint: 'JPG, PNG, PDF'},
    ],
    fields: [
      {
        id: 'gstin',
        label: 'GSTIN Number',
        required: true,
        type: 'text',
        placeholder: 'Enter 15-character GSTIN',
      },
      {
        id: 'mobile',
        label: 'Mobile No.',
        required: true,
        type: 'tel',
        placeholder: 'Enter registered mobile number',
      },
      {
        id: 'amend-details',
        label: 'Details to Amend',
        required: true,
        type: 'text',
        placeholder: 'Trade name, address, bank, or contact update',
      },
    ],
  },
  'srv-gst-cert': {
    pageTitle: 'GST Certificate Download Apply',
    uploads: [
      {
        id: 'pan-gst-copy',
        label: 'Upload PAN or Old GST Copy (Optional)',
        optional: true,
        hint: 'JPG, PNG, PDF',
      },
    ],
    fields: [
      {
        id: 'gstin',
        label: 'GSTIN Number',
        required: true,
        type: 'text',
        placeholder: 'Enter 15-character GSTIN',
      },
      {
        id: 'registered-contact',
        label: 'Registered Mobile / Email',
        required: true,
        type: 'text',
        placeholder: 'Enter GST-registered mobile or email',
      },
    ],
  },
};
