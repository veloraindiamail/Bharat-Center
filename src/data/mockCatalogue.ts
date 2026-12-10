import type {BilingualText} from '../i18n/LocalizationContext';

export type CategorySlug = 'pan-card' | 'voter-id' | 'passport' | 'pf-epfo' | 'gst';

export interface DocumentChecklistItem {
  id: string;
  label: BilingualText;
  formats: string;
  maxSizeMb: number;
  required: boolean;
}

export interface SubServiceOption {
  id: string;
  slug: string;
  categorySlug: CategorySlug;
  title: BilingualText;
  shortDescription: BilingualText;
  fullDescription: BilingualText;
  eligibility: BilingualText[];
  requiredDocuments: DocumentChecklistItem[];
  informationNeeded: BilingualText[];
  placeholderAssistanceFeeInr: number;
  officialChargesNote: BilingualText;
  teamEtaLabel: BilingualText;
  limitations: BilingualText[];
  officialPortalLabel: string;
  officialPortalUrl: string;
  mayRequireOtpOrCall: boolean;
  active: boolean;
}

export interface ServiceCategory {
  id: string;
  slug: CategorySlug;
  displayOrder: number;
  code: string;
  title: BilingualText;
  description: BilingualText;
  officialPortalUrl: string;
  subServices: SubServiceOption[];
}

/**
 * MILESTONE 1 MOCK CATALOGUE DATA
 * Strictly limited to the 5 approved MVP categories:
 * PAN Card, Voter ID, Passport, PF / EPFO, and GST.
 * Prices are configurable placeholder values — backend/admin will become the source of truth in Milestone 3+.
 */
export const MOCK_SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'cat-pan',
    slug: 'pan-card',
    displayOrder: 1,
    code: 'PAN',
    title: {en: 'PAN Card', hi: 'पैन कार्ड (PAN Card)'},
    description: {
      en: 'Assistance for New PAN application, correction/update of details, reprint requests, and e-PAN download guidance.',
      hi: 'नए पैन आवेदन, विवरण सुधार/अपडेट, रीप्रिंट अनुरोध और ई-पैन डाउनलोड सहायता।',
    },
    officialPortalUrl: 'https://www.onlineservices.nsdl.com/',
    subServices: [
      {
        id: 'srv-pan-new',
        slug: 'new-pan',
        categorySlug: 'pan-card',
        title: {en: 'New PAN Application Assistance', hi: 'नया पैन कार्ड आवेदन सहायता'},
        shortDescription: {
          en: 'Guided documentation check and online form assistance for first-time individual PAN applicants.',
          hi: 'पहली बार व्यक्तिगत पैन आवेदकों के लिए दस्तावेज़ जाँच और ऑनलाइन फॉर्म सहायता।',
        },
        fullDescription: {
          en: 'Bharat Center reviews your identity, address, and date-of-birth proofs for consistency, prepares your application details accurately, and guides you through the official submission process.',
          hi: 'भारत सेंटर आपके पहचान, पता और जन्म-तिथि प्रमाणों की जाँच करता है, आवेदन विवरण तैयार करता है और आधिकारिक प्रक्रिया में सहायता करता है।',
        },
        eligibility: [
          {
            en: 'Indian residents or eligible applicants who have never been allotted a PAN earlier.',
            hi: 'भारतीय निवासी या पात्र आवेदक जिन्हें पहले कभी पैन आवंटित नहीं हुआ है।',
          },
          {
            en: 'Applicant details across identity and date-of-birth documents should match clearly.',
            hi: 'पहचान और जन्म-तिथि दस्तावेज़ों में विवरण स्पष्ट रूप से मेल खाना चाहिए।',
          },
        ],
        requiredDocuments: [
          {
            id: 'doc-id',
            label: {en: 'Proof of Identity (e.g., Aadhaar / Voter ID / Passport)', hi: 'पहचान प्रमाण (जैसे आधार / वोटर आईडी / पासपोर्ट)'},
            formats: 'PDF, JPG, PNG',
            maxSizeMb: 5,
            required: true,
          },
          {
            id: 'doc-dob',
            label: {en: 'Proof of Date of Birth', hi: 'जन्म-तिथि का प्रमाण'},
            formats: 'PDF, JPG, PNG',
            maxSizeMb: 5,
            required: true,
          },
          {
            id: 'doc-photo-sign',
            label: {en: 'Recent Passport Photo & Clear Signature Scan', hi: 'हालिया पासपोर्ट फ़ोटो और स्पष्ट हस्ताक्षर स्कैन'},
            formats: 'JPG, PNG',
            maxSizeMb: 2,
            required: true,
          },
        ],
        informationNeeded: [
          {en: 'Full legal name as printed on identity proof', hi: 'पहचान प्रमाण के अनुसार पूरा कानूनी नाम'},
          {en: 'Father’s / Mother’s name and Date of Birth', hi: 'पिता / माता का नाम और जन्म-तिथि'},
          {en: 'Current communication address, mobile number, and email', hi: 'वर्तमान पत्राचार पता, मोबाइल नंबर और ईमेल'},
        ],
        placeholderAssistanceFeeInr: 199,
        officialChargesNote: {
          en: 'Official NSDL/UTIITSL portal fee applies separately as per official portal rules (e-PAN vs physical card dispatch).',
          hi: 'आधिकारिक NSDL/UTIITSL पोर्टल शुल्क आधिकारिक नियमों के अनुसार अलग से लागू होता है (ई-पैन बनाम फ़िज़िकल कार्ड)।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {
            en: 'PAN allotment and physical card printing/dispatch are solely controlled by Income Tax Department / Protean / UTIITSL.',
            hi: 'पैन आवंटन और फ़िज़िकल कार्ड वितरण पूर्णतः आयकर विभाग / अधिकृत एजेंसियों के अधीन है।',
          },
          {
            en: 'Holding more than one PAN is prohibited under Indian law.',
            hi: 'भारतीय कानून के तहत एक से अधिक पैन रखना वर्जित है।',
          },
        ],
        officialPortalLabel: 'Protean (NSDL) Official PAN Portal',
        officialPortalUrl: 'https://www.onlineservices.nsdl.com/',
        mayRequireOtpOrCall: true,
        active: true,
      },
      {
        id: 'srv-pan-correction',
        slug: 'pan-correction-update',
        categorySlug: 'pan-card',
        title: {en: 'PAN Correction / Update Assistance', hi: 'पैन सुधार / अपडेट सहायता'},
        shortDescription: {
          en: 'Assistance with correcting name spelling, date of birth, father’s name, photo, or signature on an existing PAN.',
          hi: 'मौजूदा पैन में नाम, जन्म-तिथि, पिता के नाम, फ़ोटो या हस्ताक्षर सुधार में सहायता।',
        },
        fullDescription: {
          en: 'We verify your supporting proofs against your existing PAN record and prepare an error-minimized correction request to reduce portal rejections.',
          hi: 'हम आपके मौजूदा पैन रिकॉर्ड के साथ सहायक प्रमाणों का मिलान करते हैं और त्रुटि-रहित सुधार आवेदन तैयार करने में सहायता करते हैं।',
        },
        eligibility: [
          {en: 'Must already hold a valid 10-character PAN.', hi: 'पहले से वैध 10-अक्षरीय पैन होना आवश्यक है।'},
          {en: 'Valid documentary proof supporting each requested correction.', hi: 'प्रत्येक सुधार के लिए वैध सहायक दस्तावेज़ आवश्यक है।'},
        ],
        requiredDocuments: [
          {
            id: 'doc-existing-pan',
            label: {en: 'Copy of Existing PAN Card / Allotment Letter', hi: 'मौजूदा पैन कार्ड / आवंटन पत्र की प्रति'},
            formats: 'PDF, JPG, PNG',
            maxSizeMb: 5,
            required: true,
          },
          {
            id: 'doc-supporting',
            label: {en: 'Supporting Proof for Requested Change', hi: 'माँगे गए सुधार का सहायक प्रमाण'},
            formats: 'PDF, JPG, PNG',
            maxSizeMb: 5,
            required: true,
          },
        ],
        informationNeeded: [
          {en: 'Existing PAN number and exact fields to update', hi: 'मौजूदा पैन नंबर और अपडेट किए जाने वाले विवरण'},
          {en: 'Current mobile number and delivery address', hi: 'वर्तमान मोबाइल नंबर और डिलीवरी पता'},
        ],
        placeholderAssistanceFeeInr: 229,
        officialChargesNote: {
          en: 'Official portal processing fee applies separately and varies by domestic/foreign dispatch option.',
          hi: 'आधिकारिक पोर्टल शुल्क अलग से लागू होता है और डिलीवरी विकल्प के अनुसार भिन्न हो सकता है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {
            en: 'Approval of name or DOB changes depends entirely on official verification against supporting records.',
            hi: 'नाम या जन्म-तिथि सुधार की स्वीकृति पूर्णतः आधिकारिक सत्यापन पर निर्भर करती है।',
          },
        ],
        officialPortalLabel: 'Protean (NSDL) Official PAN Portal',
        officialPortalUrl: 'https://www.onlineservices.nsdl.com/',
        mayRequireOtpOrCall: true,
        active: true,
      },
      {
        id: 'srv-pan-reprint',
        slug: 'pan-reprint',
        categorySlug: 'pan-card',
        title: {en: 'PAN Card Reprint Assistance', hi: 'पैन कार्ड रीप्रिंट सहायता'},
        shortDescription: {
          en: 'Request a replacement physical PAN card when your card is lost or damaged without changing data.',
          hi: 'बिना विवरण बदले खोए या क्षतिग्रस्त पैन कार्ड की नई फ़िज़िकल प्रति के लिए सहायता।',
        },
        fullDescription: {
          en: 'Structured assistance to place a physical PAN reprint request when no demographic changes are needed.',
          hi: 'जब कोई विवरण बदलाव आवश्यक न हो, तब फ़िज़िकल पैन रीप्रिंट अनुरोध हेतु व्यवस्थित सहायता।',
        },
        eligibility: [
          {en: 'Existing PAN record must already have accurate details and reachable address.', hi: 'मौजूदा पैन रिकॉर्ड में सही विवरण और उपलब्ध पता होना चाहिए।'},
        ],
        requiredDocuments: [
          {
            id: 'doc-pan-copy',
            label: {en: 'PAN Number / Existing PAN Reference', hi: 'पैन नंबर / मौजूदा पैन संदर्भ'},
            formats: 'PDF, JPG, PNG',
            maxSizeMb: 5,
            required: true,
          },
        ],
        informationNeeded: [
          {en: 'PAN number, Date of Birth / Month-Year, and Aadhaar number if linked', hi: 'पैन नंबर, जन्म-तिथि और यदि लिंक हो तो आधार विवरण'},
        ],
        placeholderAssistanceFeeInr: 149,
        officialChargesNote: {
          en: 'Official reprint portal fee applies separately as published on the official PAN agency portal.',
          hi: 'आधिकारिक रीप्रिंट पोर्टल शुल्क संबंधित पोर्टल के अनुसार अलग से लागू होता है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {en: 'Reprint dispatches only to the address on official PAN/Aadhaar record.', hi: 'रीप्रिंट केवल आधिकारिक रिकॉर्ड में दर्ज पते पर ही भेजा जाता है।'},
        ],
        officialPortalLabel: 'Protean (NSDL) Official PAN Portal',
        officialPortalUrl: 'https://www.onlineservices.nsdl.com/',
        mayRequireOtpOrCall: true,
        active: true,
      },
      {
        id: 'srv-pan-download',
        slug: 'pan-download-assistance',
        categorySlug: 'pan-card',
        title: {en: 'e-PAN Download Assistance', hi: 'ई-पैन डाउनलोड सहायता'},
        shortDescription: {
          en: 'Guided help retrieving your official digital e-PAN PDF copy securely.',
          hi: 'अपनी आधिकारिक डिजिटल ई-पैन PDF प्रति सुरक्षित रूप से प्राप्त करने में सहायता।',
        },
        fullDescription: {
          en: 'Assistance with locating the right issuing agency (NSDL, UTIITSL, or Income Tax Instant e-PAN) and completing official e-PAN retrieval.',
          hi: 'सही जारीकर्ता एजेंसी पहचानने और आधिकारिक ई-पैन डाउनलोड प्रक्रिया पूरी करने में सहायता।',
        },
        eligibility: [
          {en: 'Active mobile number or email linked with your PAN record for official portal OTP.', hi: 'आधिकारिक पोर्टल OTP के लिए पैन से लिंक सक्रिय मोबाइल या ईमेल आवश्यक है।'},
        ],
        requiredDocuments: [
          {
            id: 'doc-ack',
            label: {en: 'PAN Number or Acknowledgement Number', hi: 'पैन नंबर या एकनॉलेजमेंट नंबर'},
            formats: 'PDF, JPG, PNG',
            maxSizeMb: 5,
            required: true,
          },
        ],
        informationNeeded: [
          {en: 'PAN / Acknowledgement number and Month-Year of Birth', hi: 'पैन / एकनॉलेजमेंट नंबर और जन्म का माह-वर्ष'},
        ],
        placeholderAssistanceFeeInr: 99,
        officialChargesNote: {
          en: 'Official portal e-PAN download charge (if applicable beyond free window) applies separately.',
          hi: 'आधिकारिक पोर्टल ई-पैन शुल्क (यदि लागू हो) अलग से देय है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {en: 'Requires customer-side participation for the official portal OTP.', hi: 'आधिकारिक पोर्टल OTP के लिए ग्राहक की सहभागिता आवश्यक है।'},
        ],
        officialPortalLabel: 'Income Tax e-Filing Portal',
        officialPortalUrl: 'https://www.incometax.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
    ],
  },
  {
    id: 'cat-voter',
    slug: 'voter-id',
    displayOrder: 2,
    code: 'VOT',
    title: {en: 'Voter ID', hi: 'वोटर आईडी (Voter ID)'},
    description: {
      en: 'Support for New Voter Registration (Form 6), entry corrections, constituency/address shifting (Form 8), and e-EPIC download guidance.',
      hi: 'नया मतदाता पंजीकरण, विवरण सुधार, पता/निर्वाचन क्षेत्र स्थानांतरण और ई-एपिक डाउनलोड सहायता।',
    },
    officialPortalUrl: 'https://voters.eci.gov.in/',
    subServices: [
      {
        id: 'srv-voter-new',
        slug: 'new-voter-registration',
        categorySlug: 'voter-id',
        title: {en: 'New Voter Registration Assistance', hi: 'नया मतदाता पंजीकरण सहायता'},
        shortDescription: {
          en: 'Guided Form 6 preparation and document review for eligible Indian citizens aged 18+.',
          hi: '18+ वर्ष के पात्र भारतीय नागरिकों के लिए फॉर्म 6 तैयारी और दस्तावेज़ जाँच।',
        },
        fullDescription: {
          en: 'We verify your age and residence proofs, help identify the correct assembly constituency, and assist with submitting your online voter enrolment request.',
          hi: 'हम आपके आयु व निवास प्रमाण की जाँच करते हैं, सही विधानसभा क्षेत्र पहचानने और ऑनलाइन पंजीकरण में सहायता करते हैं।',
        },
        eligibility: [
          {en: 'Indian citizen aged 18 years or above on the qualifying date.', hi: 'निर्धारित तिथि पर 18 वर्ष या उससे अधिक आयु का भारतीय नागरिक।'},
          {en: 'Ordinary resident of the constituency being applied for.', hi: 'आवेदित निर्वाचन क्षेत्र का सामान्य निवासी।'},
        ],
        requiredDocuments: [
          {id: 'v-photo', label: {en: 'Passport-size colour photograph', hi: 'पासपोर्ट साइज़ रंगीन फ़ोटो'}, formats: 'JPG, PNG', maxSizeMb: 2, required: true},
          {id: 'v-age', label: {en: 'Proof of Age (Birth Certificate / Marksheet / Aadhaar / PAN)', hi: 'आयु प्रमाण (जन्म प्रमाण-पत्र / मार्कशीट / आधार / पैन)'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
          {id: 'v-addr', label: {en: 'Proof of Residence', hi: 'निवास प्रमाण'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
        ],
        informationNeeded: [
          {en: 'Full name, relative’s name, date of birth, and full residential address with PIN code', hi: 'पूरा नाम, अभिभावक का नाम, जन्म-तिथि और पिन कोड सहित पूरा पता'},
        ],
        placeholderAssistanceFeeInr: 149,
        officialChargesNote: {
          en: 'Official ECI Voter Portal registration has ₹0 official government fee; you pay only Bharat Center’s optional assistance fee.',
          hi: 'आधिकारिक ECI वोटर पोर्टल पर सरकारी शुल्क ₹0 है; आप केवल भारत सेंटर का वैकल्पिक सहायता शुल्क देते हैं।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {en: 'BLO field verification and EPIC inclusion are decided strictly by the Election Commission of India / ERO.', hi: 'BLO सत्यापन और मतदाता सूची में नाम शामिल करना पूर्णतः निर्वाचन आयोग / ERO के अधीन है।'},
        ],
        officialPortalLabel: 'Election Commission Voters’ Service Portal',
        officialPortalUrl: 'https://voters.eci.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
      {
        id: 'srv-voter-correction',
        slug: 'voter-id-correction',
        categorySlug: 'voter-id',
        title: {en: 'Voter ID Correction Assistance', hi: 'वोटर आईडी सुधार सहायता'},
        shortDescription: {
          en: 'Fix spelling errors in name, age/DOB, gender, relative’s name, or photograph via Form 8.',
          hi: 'फॉर्म 8 के माध्यम से नाम, आयु/जन्म-तिथि, लिंग, अभिभावक के नाम या फ़ोटो में सुधार।',
        },
        fullDescription: {
          en: 'End-to-end documentation review and application preparation for correcting entries on your existing EPIC card.',
          hi: 'मौजूदा EPIC कार्ड में त्रुटि सुधार हेतु दस्तावेज़ समीक्षा और आवेदन तैयारी।',
        },
        eligibility: [
          {en: 'Must already have an active EPIC number in the electoral roll.', hi: 'मतदाता सूची में सक्रिय EPIC नंबर होना आवश्यक है।'},
        ],
        requiredDocuments: [
          {id: 'vc-epic', label: {en: 'Existing Voter ID (EPIC) Copy', hi: 'मौजूदा वोटर आईडी (EPIC) की प्रति'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
          {id: 'vc-proof', label: {en: 'Supporting Proof for Correction', hi: 'सुधार के लिए सहायक प्रमाण'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
        ],
        informationNeeded: [
          {en: 'EPIC number and exact details to be corrected', hi: 'EPIC नंबर और सुधारे जाने वाले विवरण'},
        ],
        placeholderAssistanceFeeInr: 149,
        officialChargesNote: {
          en: 'Official ECI portal fee is ₹0; fee shown is strictly Bharat Center’s assistance fee.',
          hi: 'आधिकारिक ECI पोर्टल शुल्क ₹0 है; दिखाया गया शुल्क केवल भारत सेंटर का सहायता शुल्क है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {en: 'Final approval rests with the Electoral Registration Officer (ERO).', hi: 'अंतिम स्वीकृति निर्वाचक रजिस्ट्रीकरण अधिकारी (ERO) के अधीन है।'},
        ],
        officialPortalLabel: 'Election Commission Voters’ Service Portal',
        officialPortalUrl: 'https://voters.eci.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
      {
        id: 'srv-voter-shift',
        slug: 'voter-address-shifting',
        categorySlug: 'voter-id',
        title: {en: 'Address Shifting Assistance', hi: 'मतदाता पता स्थानांतरण सहायता'},
        shortDescription: {
          en: 'Transfer your Voter ID within the same constituency or to a new state/constituency after moving.',
          hi: 'स्थानांतरण के बाद अपने वोटर आईडी को उसी या नए निर्वाचन क्षेत्र में अपडेट करने में सहायता।',
        },
        fullDescription: {
          en: 'We verify your new residence proof and prepare your Form 8 shifting request cleanly so your electoral record reflects your current address.',
          hi: 'हम आपके नए निवास प्रमाण की जाँच करके फॉर्म 8 स्थानांतरण आवेदन तैयार करने में सहायता करते हैं।',
        },
        eligibility: [
          {en: 'Existing registered voter who has shifted residence.', hi: 'मौजूदा पंजीकृत मतदाता जिन्होंने अपना निवास बदला है।'},
        ],
        requiredDocuments: [
          {id: 'vs-epic', label: {en: 'Existing EPIC Card / Number', hi: 'मौजूदा EPIC कार्ड / नंबर'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
          {id: 'vs-newaddr', label: {en: 'New Residence Address Proof', hi: 'नए निवास पते का प्रमाण'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
        ],
        informationNeeded: [
          {en: 'EPIC number, old constituency (if known), and complete new address', hi: 'EPIC नंबर और पूरा नया निवास पता'},
        ],
        placeholderAssistanceFeeInr: 169,
        officialChargesNote: {
          en: 'Official ECI portal fee is ₹0; fee shown covers Bharat Center’s assistance service only.',
          hi: 'आधिकारिक ECI पोर्टल शुल्क ₹0 है; दिखाया गया शुल्क केवल भारत सेंटर सहायता सेवा का है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {en: 'Verification by local BLO and ERO timelines vary by state/constituency.', hi: 'स्थानीय BLO सत्यापन और ERO समय-सीमा राज्य/क्षेत्र के अनुसार भिन्न होती है।'},
        ],
        officialPortalLabel: 'Election Commission Voters’ Service Portal',
        officialPortalUrl: 'https://voters.eci.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
      {
        id: 'srv-voter-download',
        slug: 'voter-download-assistance',
        categorySlug: 'voter-id',
        title: {en: 'e-EPIC Download Assistance', hi: 'ई-एपिक (Voter ID) डाउनलोड सहायता'},
        shortDescription: {
          en: 'Guided help downloading your official digital e-EPIC PDF from the ECI portal.',
          hi: 'ECI पोर्टल से अपना आधिकारिक डिजिटल ई-एपिक PDF डाउनलोड करने में सहायता।',
        },
        fullDescription: {
          en: 'Assistance with verifying mobile linkage and retrieving your official digital Voter ID PDF.',
          hi: 'मोबाइल लिंकेज जाँचने और आधिकारिक डिजिटल वोटर आईडी PDF प्राप्त करने में सहायता।',
        },
        eligibility: [
          {en: 'Unique mobile number must be linked with your EPIC record for ECI OTP verification.', hi: 'ECI OTP सत्यापन के लिए आपका मोबाइल नंबर EPIC से लिंक होना चाहिए।'},
        ],
        requiredDocuments: [
          {id: 'vd-epic', label: {en: 'EPIC Number or Reference Number', hi: 'EPIC नंबर या रेफ़रेंस नंबर'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
        ],
        informationNeeded: [
          {en: 'EPIC number and registered state', hi: 'EPIC नंबर और पंजीकृत राज्य'},
        ],
        placeholderAssistanceFeeInr: 79,
        officialChargesNote: {
          en: 'Official ECI e-EPIC download is free; fee shown is solely Bharat Center’s assistance charge.',
          hi: 'आधिकारिक ई-एपिक डाउनलोड निःशुल्क है; दिखाया गया शुल्क केवल भारत सेंटर का सहायता शुल्क है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {en: 'If mobile is not linked on ECI records, a Form 8 mobile update is required first.', hi: 'यदि मोबाइल लिंक नहीं है, तो पहले फॉर्म 8 द्वारा मोबाइल अपडेट आवश्यक होगा।'},
        ],
        officialPortalLabel: 'Election Commission Voters’ Service Portal',
        officialPortalUrl: 'https://voters.eci.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
    ],
  },
  {
    id: 'cat-passport',
    slug: 'passport',
    displayOrder: 3,
    code: 'PASS',
    title: {en: 'Passport', hi: 'पासपोर्ट (Passport)'},
    description: {
      en: 'Documentation guidance and online application support for Fresh Passport, Reissue, and PSK/POPSK Appointment assistance.',
      hi: 'नए पासपोर्ट, री-इश्यू और PSK/POPSK अपॉइंटमेंट हेतु दस्तावेज़ जाँच व ऑनलाइन आवेदन सहायता।',
    },
    officialPortalUrl: 'https://www.passportindia.gov.in/',
    subServices: [
      {
        id: 'srv-pass-new',
        slug: 'new-passport-assistance',
        categorySlug: 'passport',
        title: {en: 'New Passport Assistance', hi: 'नया पासपोर्ट आवेदन सहायता'},
        shortDescription: {
          en: 'Complete form preparation, ECR/Non-ECR document check, and PSK appointment guidance for fresh applicants.',
          hi: 'नए आवेदकों के लिए फॉर्म तैयारी, दस्तावेज़ जाँच और PSK अपॉइंटमेंट मार्गदर्शन।',
        },
        fullDescription: {
          en: 'We carefully cross-check your address, date-of-birth, and education proofs, prepare your Passport Seva application accurately, and guide you on what to carry for your physical PSK/POPSK visit.',
          hi: 'हम आपके पता, जन्म-तिथि और शैक्षिक प्रमाणों की जाँच करते हैं, पासपोर्ट सेवा आवेदन तैयार करते हैं और PSK विज़िट हेतु मार्गदर्शन देते हैं।',
        },
        eligibility: [
          {en: 'Indian citizen applying for a fresh passport.', hi: 'नए पासपोर्ट के लिए आवेदन करने वाले भारतीय नागरिक।'},
        ],
        requiredDocuments: [
          {id: 'p-addr', label: {en: 'Proof of Present Address', hi: 'वर्तमान पते का प्रमाण'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
          {id: 'p-dob', label: {en: 'Proof of Date of Birth', hi: 'जन्म-तिथि प्रमाण'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
          {id: 'p-ecr', label: {en: 'Non-ECR Proof (e.g., 10th Marksheet, if applicable)', hi: 'नॉन-ECR प्रमाण (जैसे 10वीं मार्कशीट, यदि लागू हो)'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: false},
        ],
        informationNeeded: [
          {en: 'Applicant details, parents/spouse names, emergency contact, and preferred PSK/POPSK center', hi: 'आवेदक विवरण, माता-पिता/जीवनसाथी का नाम, आपातकालीन संपर्क और पसंदीदा PSK केंद्र'},
        ],
        placeholderAssistanceFeeInr: 349,
        officialChargesNote: {
          en: 'Official Passport Seva government fee (Normal / Tatkaal, 36 or 60 pages) is separate and paid directly as per official MEA fee schedule.',
          hi: 'आधिकारिक पासपोर्ट सेवा सरकारी शुल्क (नॉर्मल / तत्काल) अलग से और आधिकारिक MEA दरों के अनुसार लागू होता है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side form & review)', hi: '12–24 घंटे (टीम-साइड फॉर्म व जाँच)'},
        limitations: [
          {en: 'In-person biometric visit at PSK/POPSK and Police Verification are mandatory official steps outside Bharat Center’s control.', hi: 'PSK/POPSK पर व्यक्तिगत बायोमेट्रिक उपस्थिति और पुलिस सत्यापन अनिवार्य आधिकारिक चरण हैं।'},
        ],
        officialPortalLabel: 'Passport Seva Official Portal (MEA)',
        officialPortalUrl: 'https://www.passportindia.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
      {
        id: 'srv-pass-reissue',
        slug: 'passport-reissue-assistance',
        categorySlug: 'passport',
        title: {en: 'Passport Reissue Assistance', hi: 'पासपोर्ट री-इश्यू सहायता'},
        shortDescription: {
          en: 'Assistance for expiring passports, exhausted pages, address/spouse updates, or damaged/lost reissue.',
          hi: 'समाप्त हो रहे पासपोर्ट, पृष्ठ समाप्त होने, पता/जीवनसाथी अपडेट या क्षतिग्रस्त/खोए पासपोर्ट री-इश्यू सहायता।',
        },
        fullDescription: {
          en: 'Structured preparation of your Reissue application with the right reason codes and annexure checklist.',
          hi: 'सही कारण कोड और अनुलग्नक चेकलिस्ट के साथ री-इश्यू आवेदन की व्यवस्थित तैयारी।',
        },
        eligibility: [
          {en: 'Existing Indian passport holder eligible for reissue under MEA rules.', hi: 'MEA नियमों के तहत री-इश्यू के पात्र मौजूदा भारतीय पासपोर्ट धारक।'},
        ],
        requiredDocuments: [
          {id: 'pr-old', label: {en: 'Existing Passport First & Last Pages', hi: 'मौजूदा पासपोर्ट के पहले और अंतिम पृष्ठ'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
          {id: 'pr-chg', label: {en: 'Supporting Proof for Any Detail Change (if applicable)', hi: 'विवरण परिवर्तन का सहायक प्रमाण (यदि लागू हो)'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: false},
        ],
        informationNeeded: [
          {en: 'Existing passport number, issue/expiry dates, place of issue, and reissue reason', hi: 'मौजूदा पासपोर्ट नंबर, जारी/समाप्ति तिथि और री-इश्यू कारण'},
        ],
        placeholderAssistanceFeeInr: 349,
        officialChargesNote: {
          en: 'Official Passport Seva reissue fee varies by scheme (Normal/Tatkaal) and is separate from Bharat Center’s assistance fee.',
          hi: 'आधिकारिक री-इश्यू शुल्क योजना के अनुसार अलग से देय है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side form & review)', hi: '12–24 घंटे (टीम-साइड फॉर्म व जाँच)'},
        limitations: [
          {en: 'Physical PSK visit and official police/RPO clearance remain solely under MEA authority.', hi: 'PSK विज़िट और पुलिस/RPO स्वीकृति पूर्णतः MEA के अधीन है।'},
        ],
        officialPortalLabel: 'Passport Seva Official Portal (MEA)',
        officialPortalUrl: 'https://www.passportindia.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
      {
        id: 'srv-pass-appt',
        slug: 'passport-appointment-assistance',
        categorySlug: 'passport',
        title: {en: 'Passport Appointment Assistance', hi: 'पासपोर्ट अपॉइंटमेंट सहायता'},
        shortDescription: {
          en: 'Help checking PSK/POPSK slot availability and scheduling/rescheduling your official appointment.',
          hi: 'PSK/POPSK स्लॉट उपलब्धता जाँचने और अपॉइंटमेंट शेड्यूल/री-शेड्यूल करने में सहायता।',
        },
        fullDescription: {
          en: 'Assistance with slot checks, scheduling, and preparing your appointment receipt and document folder checklist.',
          hi: 'स्लॉट जाँच, अपॉइंटमेंट बुकिंग और दस्तावेज़ फ़ोल्डर चेकलिस्ट तैयारी में सहायता।',
        },
        eligibility: [
          {en: 'Valid Passport Seva ARN / application reference.', hi: 'वैध पासपोर्ट सेवा ARN / आवेदन संदर्भ आवश्यक है।'},
        ],
        requiredDocuments: [
          {id: 'pa-arn', label: {en: 'Existing Application Reference (ARN) / Draft Summary', hi: 'मौजूदा आवेदन संदर्भ (ARN) / ड्राफ्ट सारांश'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
        ],
        informationNeeded: [
          {en: 'Preferred city/PSK and suitable date windows', hi: 'पसंदीदा शहर/PSK और उपयुक्त तिथियाँ'},
        ],
        placeholderAssistanceFeeInr: 199,
        officialChargesNote: {
          en: 'Any unpaid official Passport Seva government fee must be settled separately on the official portal.',
          hi: 'कोई भी शेष आधिकारिक सरकारी शुल्क पोर्टल पर अलग से देय होगा।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {en: 'Appointment slot dates depend strictly on live PSK/POPSK availability released by MEA.', hi: 'अपॉइंटमेंट तिथियाँ पूर्णतः MEA द्वारा जारी लाइव स्लॉट उपलब्धता पर निर्भर हैं।'},
        ],
        officialPortalLabel: 'Passport Seva Official Portal (MEA)',
        officialPortalUrl: 'https://www.passportindia.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
    ],
  },
  {
    id: 'cat-pf',
    slug: 'pf-epfo',
    displayOrder: 4,
    code: 'PF',
    title: {en: 'PF / EPFO', hi: 'पीएफ / ईपीएफओ (PF / EPFO)'},
    description: {
      en: 'Online assistance for EPF withdrawal claims, KYC seeding guidance, UAN activation/support, and supported member portal tasks.',
      hi: 'ईपीएफ निकासी दावा, KYC सीडिंग मार्गदर्शन, UAN सहायता और समर्थित सदस्य पोर्टल कार्य।',
    },
    officialPortalUrl: 'https://unifiedportal-mem.epfindia.gov.in/',
    subServices: [
      {
        id: 'srv-pf-withdrawal',
        slug: 'pf-withdrawal-assistance',
        categorySlug: 'pf-epfo',
        title: {en: 'PF Withdrawal Claim Assistance', hi: 'पीएफ निकासी (Withdrawal) सहायता'},
        shortDescription: {
          en: 'Guidance and claim preparation for eligible EPF advance (Form 31) or final settlement (Form 19 / 10C).',
          hi: 'पात्र ईपीएफ एडवांस (फॉर्म 31) या अंतिम निपटान (फॉर्म 19 / 10C) के लिए मार्गदर्शन व तैयारी।',
        },
        fullDescription: {
          en: 'We verify whether your UAN, KYC (Aadhaar, PAN, Bank), and date-of-exit details meet EPFO prerequisites before guiding your online claim submission.',
          hi: 'ऑनलाइन दावा जमा करने से पहले हम आपके UAN, KYC (आधार, पैन, बैंक) और एग्ज़िट तिथि की पूर्व-जाँच करते हैं।',
        },
        eligibility: [
          {en: 'Active UAN with Aadhaar-linked mobile number and verified bank KYC.', hi: 'आधार-लिंक्ड मोबाइल और सत्यापित बैंक KYC के साथ सक्रिय UAN।'},
        ],
        requiredDocuments: [
          {id: 'pf-uan', label: {en: 'UAN Number & Member Passbook Screenshot (if available)', hi: 'UAN नंबर और सदस्य पासबुक स्क्रीनशॉट (यदि उपलब्ध हो)'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
          {id: 'pf-bank', label: {en: 'Cancelled Cheque / Bank Passbook Front Page', hi: 'कैंसिल चेक / बैंक पासबुक का प्रथम पृष्ठ'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
        ],
        informationNeeded: [
          {en: 'UAN, claim type (Advance / Final), and current employment status', hi: 'UAN, दावा प्रकार (एडवांस / अंतिम) और वर्तमान रोज़गार स्थिति'},
        ],
        placeholderAssistanceFeeInr: 249,
        officialChargesNote: {
          en: 'EPFO charges ₹0 official portal fee for online claims. Fee shown is strictly Bharat Center’s assistance fee.',
          hi: 'EPFO ऑनलाइन दावे पर ₹0 सरकारी शुल्क लेता है। दिखाया गया शुल्क केवल भारत सेंटर सहायता का है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side review & filing)', hi: '12–24 घंटे (टीम-साइड जाँच व फाइलिंग)'},
        limitations: [
          {en: 'Claim approval and bank credit timelines are controlled strictly by EPFO field offices. Never share bank OTPs or UPI PINs.', hi: 'दावा स्वीकृति और बैंक क्रेडिट समय पूर्णतः EPFO कार्यालयों के अधीन है। कभी भी बैंक OTP या UPI PIN साझा न करें।'},
        ],
        officialPortalLabel: 'EPFO Unified Member Portal',
        officialPortalUrl: 'https://unifiedportal-mem.epfindia.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
      {
        id: 'srv-pf-kyc',
        slug: 'pf-kyc-assistance',
        categorySlug: 'pf-epfo',
        title: {en: 'PF KYC Update Assistance', hi: 'पीएफ KYC अपडेट सहायता'},
        shortDescription: {
          en: 'Guided submission for linking bank account, PAN, or Aadhaar KYC on your EPFO member profile.',
          hi: 'अपने EPFO सदस्य प्रोफ़ाइल पर बैंक खाता, पैन या आधार KYC जोड़ने में सहायता।',
        },
        fullDescription: {
          en: 'We check name/IFSC consistency across your documents and assist in submitting clean KYC requests to avoid employer/bank rejection.',
          hi: 'अस्वीकृति से बचने के लिए हम दस्तावेज़ों में नाम/IFSC मिलान जाँचकर KYC अनुरोध में सहायता करते हैं।',
        },
        eligibility: [
          {en: 'Active UAN and Aadhaar-linked mobile for official EPFO portal OTP.', hi: 'आधिकारिक EPFO पोर्टल OTP के लिए सक्रिय UAN और आधार-लिंक्ड मोबाइल।'},
        ],
        requiredDocuments: [
          {id: 'pk-bank', label: {en: 'Bank Passbook / Cancelled Cheque & PAN Copy', hi: 'बैंक पासबुक / कैंसिल चेक और पैन प्रति'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
        ],
        informationNeeded: [
          {en: 'UAN, Bank Account Number, IFSC code, and PAN', hi: 'UAN, बैंक खाता संख्या, IFSC कोड और पैन'},
        ],
        placeholderAssistanceFeeInr: 149,
        officialChargesNote: {
          en: 'EPFO official KYC update fee is ₹0; fee shown is Bharat Center’s assistance charge only.',
          hi: 'EPFO आधिकारिक KYC शुल्क ₹0 है; दिखाया गया शुल्क केवल भारत सेंटर सहायता का है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {en: 'Bank/Employer digital approval of submitted KYC depends on the employer and bank verification system.', hi: 'KYC की अंतिम स्वीकृति नियोक्ता और बैंक सत्यापन प्रणाली पर निर्भर करती है।'},
        ],
        officialPortalLabel: 'EPFO Unified Member Portal',
        officialPortalUrl: 'https://unifiedportal-mem.epfindia.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
      {
        id: 'srv-pf-uan',
        slug: 'uan-related-assistance',
        categorySlug: 'pf-epfo',
        title: {en: 'UAN Activation & Supported EPFO Tasks', hi: 'UAN सक्रियण एवं समर्थित EPFO कार्य'},
        shortDescription: {
          en: 'Assistance with UAN activation, password recovery guidance, passbook review, and supported member tasks.',
          hi: 'UAN सक्रियण, पासवर्ड रिकवरी मार्गदर्शन, पासबुक समीक्षा और समर्थित सदस्य कार्य।',
        },
        fullDescription: {
          en: 'Clear, step-by-step assistance for activating your UAN, checking member service history, or preparing supported profile corrections.',
          hi: 'UAN सक्रिय करने, सेवा इतिहास जाँचने और समर्थित प्रोफ़ाइल सुधार हेतु चरण-दर-चरण सहायता।',
        },
        eligibility: [
          {en: 'EPFO member with UAN or Member ID and Aadhaar-linked mobile number.', hi: 'UAN या मेंबर आईडी और आधार-लिंक्ड मोबाइल वाले EPFO सदस्य।'},
        ],
        requiredDocuments: [
          {id: 'pu-id', label: {en: 'Aadhaar / UAN Reference / Payslip showing PF ID', hi: 'आधार / UAN संदर्भ / PF आईडी दर्शाने वाली पेस्लिप'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
        ],
        informationNeeded: [
          {en: 'UAN / Member ID, Date of Birth, and specific task requested', hi: 'UAN / मेंबर आईडी, जन्म-तिथि और आवश्यक कार्य विवरण'},
        ],
        placeholderAssistanceFeeInr: 149,
        officialChargesNote: {
          en: 'EPFO official portal fee is ₹0; fee shown covers Bharat Center’s assistance service only.',
          hi: 'EPFO आधिकारिक पोर्टल शुल्क ₹0 है; दिखाया गया शुल्क केवल भारत सेंटर सहायता का है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {en: 'Only explicitly supported EPFO member tasks are processed; employer-only actions require employer cooperation.', hi: 'केवल समर्थित सदस्य कार्य ही प्रोसेस किए जाते हैं; नियोक्ता-स्तरीय कार्यों के लिए नियोक्ता का सहयोग आवश्यक है।'},
        ],
        officialPortalLabel: 'EPFO Unified Member Portal',
        officialPortalUrl: 'https://unifiedportal-mem.epfindia.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
    ],
  },
  {
    id: 'cat-gst',
    slug: 'gst',
    displayOrder: 5,
    code: 'GST',
    title: {en: 'GST', hi: 'जीएसटी (GST)'},
    description: {
      en: 'Assistance for New GST Registration, GST Return Filing support, Registration Amendments, and Certificate Download.',
      hi: 'नया जीएसटी पंजीकरण, रिटर्न फाइलिंग सहायता, पंजीकरण संशोधन और प्रमाण-पत्र डाउनलोड सहायता।',
    },
    officialPortalUrl: 'https://www.gst.gov.in/',
    subServices: [
      {
        id: 'srv-gst-reg',
        slug: 'gst-registration',
        categorySlug: 'gst',
        title: {en: 'GST Registration Assistance', hi: 'जीएसटी पंजीकरण सहायता'},
        shortDescription: {
          en: 'Document checklist verification and GST REG-01 filing assistance for proprietors and eligible businesses.',
          hi: 'प्रोप्राइटर और पात्र व्यवसायों के लिए दस्तावेज़ जाँच व GST REG-01 फाइलिंग सहायता।',
        },
        fullDescription: {
          en: 'We review your PAN, business address proof (electricity bill/rent agreement/NOC), bank proof, and HSN/SAC codes before preparing your GST registration application.',
          hi: 'हम आपके पैन, व्यावसायिक पता प्रमाण, बैंक प्रमाण और HSN/SAC कोड की जाँच करके जीएसटी पंजीकरण आवेदन तैयार करते हैं।',
        },
        eligibility: [
          {en: 'Businesses or individuals meeting GST threshold or opting for voluntary registration.', hi: 'जीएसटी सीमा के अंतर्गत आने वाले या स्वैच्छिक पंजीकरण चाहने वाले व्यवसाय/व्यक्ति।'},
        ],
        requiredDocuments: [
          {id: 'g-pan', label: {en: 'Applicant PAN & Identity Proof + Photograph', hi: 'आवेदक का पैन, पहचान प्रमाण और फ़ोटो'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
          {id: 'g-addr', label: {en: 'Principal Place of Business Proof (Utility Bill + Rent Agreement / NOC)', hi: 'व्यवसाय स्थान का प्रमाण (बिजली बिल + किराया समझौता / NOC)'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
          {id: 'g-bank', label: {en: 'Cancelled Cheque / Bank Statement Front Page', hi: 'कैंसिल चेक / बैंक स्टेटमेंट प्रथम पृष्ठ'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
        ],
        informationNeeded: [
          {en: 'Trade name, business constitution, nature of goods/services (HSN/SAC), and state/district', hi: 'ट्रेड नाम, व्यवसाय का प्रकार, वस्तु/सेवा विवरण (HSN/SAC) और राज्य/ज़िला'},
        ],
        placeholderAssistanceFeeInr: 599,
        officialChargesNote: {
          en: 'Official GST Portal registration fee is ₹0. Fee shown is Bharat Center’s assistance fee (configurable placeholder).',
          hi: 'आधिकारिक जीएसटी पोर्टल पंजीकरण शुल्क ₹0 है। दिखाया गया शुल्क भारत सेंटर का सहायता शुल्क है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side filing prep)', hi: '12–24 घंटे (टीम-साइड फाइलिंग तैयारी)'},
        limitations: [
          {en: 'GSTIN grant, Aadhaar authentication, clarification notices (REG-03), or physical verification are controlled by GST tax authorities.', hi: 'GSTIN आवंटन, आधार प्रमाणीकरण और सत्यापन पूर्णतः जीएसटी कर अधिकारियों के अधीन हैं।'},
        ],
        officialPortalLabel: 'Official GST Portal (GSTN)',
        officialPortalUrl: 'https://www.gst.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
      {
        id: 'srv-gst-return',
        slug: 'gst-return-filing-assistance',
        categorySlug: 'gst',
        title: {en: 'GST Return Filing Assistance', hi: 'जीएसटी रिटर्न फाइलिंग सहायता'},
        shortDescription: {
          en: 'Guided filing assistance for Nil returns and structured GSTR-1 / GSTR-3B summaries.',
          hi: 'निल रिटर्न और व्यवस्थित GSTR-1 / GSTR-3B सारांश फाइलिंग में सहायता।',
        },
        fullDescription: {
          en: 'Assistance preparing periodic GST return data based on invoices and summaries supplied by the taxpayer.',
          hi: 'करदाता द्वारा प्रदान किए गए बिल व सारांश के आधार पर आवधिक जीएसटी रिटर्न तैयारी सहायता।',
        },
        eligibility: [
          {en: 'Active GSTIN holder with organized sales/purchase records for the return period.', hi: 'सक्रिय GSTIN धारक जिनके पास संबंधित अवधि का बिक्री/खरीद विवरण उपलब्ध हो।'},
        ],
        requiredDocuments: [
          {id: 'gr-inv', label: {en: 'Sales / Purchase Invoice Summary (or Nil declaration)', hi: 'बिक्री / खरीद इनवॉइस सारांश (या निल घोषणा)'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
        ],
        informationNeeded: [
          {en: 'GSTIN, return period (month/quarter), and tax summary', hi: 'GSTIN, रिटर्न अवधि (माह/तिमाही) और कर सारांश'},
        ],
        placeholderAssistanceFeeInr: 399,
        officialChargesNote: {
          en: 'Any applicable GST tax liability, interest, or late fee is paid directly by the taxpayer on the official GST portal.',
          hi: 'कोई भी लागू जीएसटी कर, ब्याज या विलंब शुल्क करदाता द्वारा सीधे आधिकारिक जीएसटी पोर्टल पर देय होगा।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {en: 'Taxpayer remains responsible for accuracy of invoice figures and timely tax payment.', hi: 'इनवॉइस आँकड़ों की सटीकता और समय पर कर भुगतान की जिम्मेदारी करदाता की होती है।'},
        ],
        officialPortalLabel: 'Official GST Portal (GSTN)',
        officialPortalUrl: 'https://www.gst.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
      {
        id: 'srv-gst-amendment',
        slug: 'gst-amendment',
        categorySlug: 'gst',
        title: {en: 'GST Amendment Assistance', hi: 'जीएसटी संशोधन (Amendment) सहायता'},
        shortDescription: {
          en: 'Update trade name, address, contact details, bank account, or core/non-core GST registration fields.',
          hi: 'ट्रेड नाम, पता, संपर्क विवरण, बैंक खाता या जीएसटी पंजीकरण विवरण अपडेट करने में सहायता।',
        },
        fullDescription: {
          en: 'Preparation and verification of supporting documents for core or non-core GST registration amendments.',
          hi: 'कोर या नॉन-कोर जीएसटी पंजीकरण संशोधन हेतु दस्तावेज़ जाँच व तैयारी।',
        },
        eligibility: [
          {en: 'Active GSTIN holder with valid supporting proof for the requested amendment.', hi: 'सक्रिय GSTIN धारक जिनके पास संशोधन हेतु वैध प्रमाण उपलब्ध हो।'},
        ],
        requiredDocuments: [
          {id: 'ga-proof', label: {en: 'Supporting Proof for Amended Field', hi: 'संशोधित विवरण का सहायक प्रमाण'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
        ],
        informationNeeded: [
          {en: 'GSTIN and exact details to be amended', hi: 'GSTIN और संशोधित किए जाने वाले विवरण'},
        ],
        placeholderAssistanceFeeInr: 299,
        officialChargesNote: {
          en: 'Official GST portal amendment fee is ₹0; fee shown is Bharat Center’s assistance charge only.',
          hi: 'आधिकारिक जीएसटी पोर्टल संशोधन शुल्क ₹0 है; दिखाया गया शुल्क केवल भारत सेंटर सहायता का है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {en: 'Core field amendments require GST tax officer review and approval.', hi: 'कोर फील्ड संशोधनों के लिए जीएसटी कर अधिकारी की समीक्षा और स्वीकृति आवश्यक है।'},
        ],
        officialPortalLabel: 'Official GST Portal (GSTN)',
        officialPortalUrl: 'https://www.gst.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
      {
        id: 'srv-gst-cert',
        slug: 'gst-certificate-download-assistance',
        categorySlug: 'gst',
        title: {en: 'GST Certificate Download Assistance', hi: 'जीएसटी प्रमाण-पत्र डाउनलोड सहायता'},
        shortDescription: {
          en: 'Retrieve your official GST Registration Certificate (Form GST REG-06) PDF.',
          hi: 'अपना आधिकारिक जीएसटी पंजीकरण प्रमाण-पत्र (Form GST REG-06) PDF प्राप्त करें।',
        },
        fullDescription: {
          en: 'Guided help retrieving your official GST REG-06 registration certificate PDF cleanly.',
          hi: 'आधिकारिक GST REG-06 पंजीकरण प्रमाण-पत्र PDF प्राप्त करने में मार्गदर्शन।',
        },
        eligibility: [
          {en: 'Active registered GST taxpayer with portal access.', hi: 'पोर्टल एक्सेस वाले सक्रिय पंजीकृत जीएसटी करदाता।'},
        ],
        requiredDocuments: [
          {id: 'gc-gstin', label: {en: 'GSTIN Reference Details', hi: 'GSTIN संदर्भ विवरण'}, formats: 'PDF, JPG, PNG', maxSizeMb: 5, required: true},
        ],
        informationNeeded: [
          {en: 'GSTIN and registered business name', hi: 'GSTIN और पंजीकृत व्यवसाय का नाम'},
        ],
        placeholderAssistanceFeeInr: 99,
        officialChargesNote: {
          en: 'Official GST portal download is ₹0; fee shown is strictly Bharat Center’s assistance charge.',
          hi: 'आधिकारिक पोर्टल डाउनलोड ₹0 है; दिखाया गया शुल्क केवल भारत सेंटर सहायता का है।',
        },
        teamEtaLabel: {en: '12–24 hours (team-side assistance)', hi: '12–24 घंटे (टीम-साइड सहायता)'},
        limitations: [
          {en: 'Requires authorized taxpayer participation for official portal access/OTP.', hi: 'आधिकारिक पोर्टल एक्सेस/OTP के लिए करदाता की अधिकृत सहभागिता आवश्यक है।'},
        ],
        officialPortalLabel: 'Official GST Portal (GSTN)',
        officialPortalUrl: 'https://www.gst.gov.in/',
        mayRequireOtpOrCall: true,
        active: true,
      },
    ],
  },
];

export function findCategoryBySlug(slug: string): ServiceCategory | undefined {
  return MOCK_SERVICE_CATEGORIES.find((c) => c.slug === slug);
}

export function findSubServiceBySlugs(
  categorySlug: string,
  serviceSlug: string
): {category: ServiceCategory; service: SubServiceOption} | undefined {
  const category = findCategoryBySlug(categorySlug);
  if (!category) return undefined;
  const service = category.subServices.find((s) => s.slug === serviceSlug);
  if (!service) return undefined;
  return {category, service};
}
