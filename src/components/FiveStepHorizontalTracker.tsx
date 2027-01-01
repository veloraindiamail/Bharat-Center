import React from 'react';
import {AlertCircle, CalendarClock, Check, CheckCircle2, Clock} from 'lucide-react';
import type {MockChildServiceOrder, OrderStatus, TrackerStepState} from '../data/mockPreviewData';
import {
  addWorkingDays,
  estimateServiceCompletionDays,
  formatShortDayMonth,
} from '../data/orderRepository';
import {useLocalization} from '../i18n/LocalizationContext';
import {getChildDisplayStatus} from './StatusLabel';

export interface StepperStepDefinition {
  id: 'docs_details' | 'paid' | 'team_assigned' | 'processed' | 'completed';
  label: string;
  shortLabel?: string;
}

export interface ServiceStepperConfig {
  steps?: StepperStepDefinition[];
  estimatedDays?: number;
}

/**
 * Per-service stepper configuration registry.
 * Services without an explicit override automatically use the default 5-step sequence:
 * 1. Docs & Details -> 2. Paid -> 3. Team Assigned -> 4. Processed -> 5. Completed
 */
export const SERVICE_STEPPER_CONFIGS: Record<string, ServiceStepperConfig> = {
  // Example overrides can be added here by serviceSlug or categorySlug whenever a service
  // needs custom step names or custom turnaround days.
  passport: {estimatedDays: 12},
  'voter-id': {estimatedDays: 10},
  gst: {estimatedDays: 7},
  'pf-epfo': {estimatedDays: 5},
  'pan-card': {estimatedDays: 7},
};

interface FiveStepHorizontalTrackerProps {
  tracker: TrackerStepState;
  status: OrderStatus;
  compact?: boolean;
  adminHandler?: MockChildServiceOrder['adminHandler'];
  /** Optional dynamic step dates saved on the Firestore child order (actual or estimated). */
  stepDates?: MockChildServiceOrder['stepDates'];
  /** Optional overall estimated/actual completion date (e.g., "10 Jan 2027"). */
  estimatedCompletionDate?: string;
  /** Order creation timestamp (ms) used to compute realistic fallback dates when stepDates are absent. */
  orderCreatedAtMs?: number;
  /** Order creation label (e.g., "01 Jan 2027, 07:32 PM") used as fallback date for initial steps. */
  orderCreatedAtLabel?: string;
  /** Service category slug for per-service config & SLA estimates. */
  categorySlug?: string;
  /** Service slug for per-service config & SLA estimates. */
  serviceSlug?: string;
  /** Current status note shown inside the summary box directly below the stepper. */
  statusNote?: string;
  /** Optional final deliverable filename (shown on Completed step tooltip/note). */
  finalOutputName?: string;
}

interface TrackerUiLabels {
  defaultSteps: [string, string, string, string, string];
  shortSteps: [string, string, string, string, string];
  estPrefix: string;
  estimatedCompletion: string;
  completedOn: string;
  pendingNote: string;
  inProgressNote: string;
  completedPdfNote: string;
}

const TRACKER_UI_LABELS: Record<string, TrackerUiLabels> = {
  en: {
    defaultSteps: ['Docs & Details', 'Paid', 'Team Assigned', 'Processed', 'Completed'],
    shortSteps: ['Docs & Details', 'Paid', 'Team Assigned', 'Processed', 'Completed'],
    estPrefix: 'Est.',
    estimatedCompletion: 'Estimated Completion',
    completedOn: 'Completed on',
    pendingNote: 'Payment verified. Waiting for our team to accept and assign your order.',
    inProgressNote: 'Your order is assigned to our team and actively being processed.',
    completedPdfNote: 'Your order is completed. Final PDF / acknowledgement is available below.',
  },
  hi: {
    defaultSteps: ['दस्तावेज़ व विवरण', 'भुगतान', 'टीम नियुक्त', 'प्रोसेस्ड', 'पूर्ण'],
    shortSteps: ['दस्तावेज़ व विवरण', 'भुगतान', 'टीम नियुक्त', 'प्रोसेस्ड', 'पूर्ण'],
    estPrefix: 'अनुमान',
    estimatedCompletion: 'अनुमानित पूर्णता',
    completedOn: 'पूर्ण तिथि',
    pendingNote: 'भुगतान सत्यापित। टीम द्वारा ऑर्डर स्वीकार और नियुक्त करने की प्रतीक्षा है।',
    inProgressNote: 'आपका ऑर्डर टीम को नियुक्त कर दिया गया है और काम जारी है।',
    completedPdfNote: 'आपका ऑर्डर पूर्ण हो गया है। अंतिम PDF / पावती नीचे डाउनलोड के लिए उपलब्ध है।',
  },
  mr: {
    defaultSteps: ['कागदपत्रे व तपशील', 'पेमेंट', 'टीम नियुक्त', 'प्रक्रिया पूर्ण', 'पूर्ण'],
    shortSteps: ['कागदपत्रे व तपशील', 'पेमेंट', 'टीम नियुक्त', 'प्रक्रिया पूर्ण', 'पूर्ण'],
    estPrefix: 'अंदाजे',
    estimatedCompletion: 'अंदाजे पूर्णता',
    completedOn: 'पूर्ण दिनांक',
    pendingNote: 'पेमेंट सत्यापित. टीमकडून ऑर्डर स्वीकारण्याची प्रतीक्षा आहे.',
    inProgressNote: 'तुमची ऑर्डर टीमकडे दिली आहे आणि काम वेगाने सुरू आहे.',
    completedPdfNote: 'तुमची ऑर्डर पूर्ण झाली आहे. अंतिम PDF खाली डाउनलोडसाठी उपलब्ध आहे.',
  },
  bn: {
    defaultSteps: ['নথি ও তথ্য', 'পেমেন্ট', 'টিম নিযুক্ত', 'প্রক্রিয়াকৃত', 'সম্পন্ন'],
    shortSteps: ['নথি ও তথ্য', 'পেমেন্ট', 'টিম নিযুক্ত', 'প্রক্রিয়াকৃত', 'সম্পন্ন'],
    estPrefix: 'আনুমানিক',
    estimatedCompletion: 'আনুমানিক সমাপ্তি',
    completedOn: 'সম্পন্ন হয়েছে',
    pendingNote: 'পেমেন্ট যাচাই হয়েছে। টিম অর্ডার গ্রহণ করার অপেক্ষায় আছে।',
    inProgressNote: 'আপনার অর্ডারটি টিমের কাছে নিযুক্ত হয়েছে এবং কাজ চলছে।',
    completedPdfNote: 'আপনার অর্ডার সম্পন্ন হয়েছে। চূড়ান্ত PDF নিচে ডাউনলোড করা যাবে।',
  },
  ta: {
    defaultSteps: ['ஆவணம் & விவரம்', 'கட்டணம்', 'குழு ஒதுக்கீடு', 'செயலாக்கம்', 'முடிந்தது'],
    shortSteps: ['ஆவணம் & விவரம்', 'கட்டணம்', 'குழு ஒதுக்கீடு', 'செயலாக்கம்', 'முடிந்தது'],
    estPrefix: 'மதிப்பு',
    estimatedCompletion: 'எதிர்பார்க்கப்படும் நிறைவு',
    completedOn: 'முடிந்த தேதி',
    pendingNote: 'கட்டணம் சரிபார்க்கப்பட்டது. குழு ஆர்டரை ஏற்க காத்திருக்கிறது.',
    inProgressNote: 'உங்கள் ஆர்டர் குழுவிற்கு ஒதுக்கப்பட்டு பணிகள் நடைபெற்று வருகின்றன.',
    completedPdfNote: 'உங்கள் ஆர்டர் முடிந்தது. இறுதி PDF கீழே பதிவிறக்கத்திற்கு தயாராக உள்ளது.',
  },
  te: {
    defaultSteps: ['పత్రాలు & వివరాలు', 'చెల్లింపు', 'టీమ్ కేటాయింపు', 'ప్రాసెస్', 'పూర్తయింది'],
    shortSteps: ['పత్రాలు & వివరాలు', 'చెల్లింపు', 'టీమ్ కేటాయింపు', 'ప్రాసెస్', 'పూర్తయింది'],
    estPrefix: 'అంచనా',
    estimatedCompletion: 'అంచనా పూర్తి తేదీ',
    completedOn: 'పూర్తయిన తేదీ',
    pendingNote: 'చెల్లింపు ధృవీకరించబడింది. టీమ్ ఆర్డర్‌ను ఆమోదించడానికి వేచి ఉంది.',
    inProgressNote: 'మీ ఆర్డర్ టీమ్‌కు కేటాయించబడింది మరియు పని చురుకుగా జరుగుతోంది.',
    completedPdfNote: 'మీ ఆర్డర్ పూర్తయింది. తుది PDF క్రింద డౌన్‌లోడ్‌కు అందుబాటులో ఉంది.',
  },
  gu: {
    defaultSteps: ['દસ્તાવેજ અને વિગત', 'ચુકવણી', 'ટીમ નિયુક્ત', 'પ્રોસેસ્ડ', 'પૂર્ણ'],
    shortSteps: ['દસ્તાવેજ અને વિગત', 'ચુકવણી', 'ટીમ નિયુક્ત', 'પ્રોસેસ્ડ', 'પૂર્ણ'],
    estPrefix: 'અંદાજે',
    estimatedCompletion: 'અંદાજિત પૂર્ણતા',
    completedOn: 'પૂર્ણ તારીખ',
    pendingNote: 'ચુકવણી ચકાસાઈ છે. ટીમ દ્વારા ઓર્ડર સ્વીકારવાની રાહ છે.',
    inProgressNote: 'તમારો ઓર્ડર ટીમને સોંપાયો છે અને કામ ચાલુ છે.',
    completedPdfNote: 'તમારો ઓર્ડર પૂર્ણ થયો છે. અંતિમ PDF નીચે ડાઉનલોડ માટે ઉપલબ્ધ છે.',
  },
  kn: {
    defaultSteps: ['ದಾಖಲೆ & ವಿವರ', 'ಪಾವತಿ', 'ತಂಡ ನಿಯೋಜನೆ', 'ಪ್ರಕ್ರಿಯೆ', 'ಪೂರ್ಣ'],
    shortSteps: ['ದಾಖಲೆ & ವಿವರ', 'ಪಾವತಿ', 'ತಂಡ ನಿಯೋಜನೆ', 'ಪ್ರಕ್ರಿಯೆ', 'ಪೂರ್ಣ'],
    estPrefix: 'ಅಂದಾಜು',
    estimatedCompletion: 'ಅಂದಾಜು ಪೂರ್ಣಗೊಳಿಸುವಿಕೆ',
    completedOn: 'ಪೂರ್ಣಗೊಂಡ ದಿನಾಂಕ',
    pendingNote: 'ಪಾವತಿ ದೃಢಪಟ್ಟಿದೆ. ತಂಡ ಆರ್ಡರ್ ಸ್ವೀಕರಿಸಲು ಕಾಯಲಾಗುತ್ತಿದೆ.',
    inProgressNote: 'ನಿಮ್ಮ ಆರ್ಡರ್ ತಂಡಕ್ಕೆ ನಿಯೋಜಿಸಲಾಗಿದೆ ಮತ್ತು ಕೆಲಸ ನಡೆಯುತ್ತಿದೆ.',
    completedPdfNote: 'ನಿಮ್ಮ ಆರ್ಡರ್ ಪೂರ್ಣಗೊಂಡಿದೆ. ಅಂತಿಮ PDF ಕೆಳಗೆ ಡೌನ್‌ಲೋಡ್‌ಗೆ ಲಭ್ಯವಿದೆ.',
  },
  ml: {
    defaultSteps: ['രേഖകളും വിവരവും', 'പണമടപ്പ്', 'ടീം നിയമനം', 'പ്രോസസ്സ്', 'പൂർത്തിയായി'],
    shortSteps: ['രേഖകളും വിവരവും', 'പണമടപ്പ്', 'ടീം നിയമനം', 'പ്രോസസ്സ്', 'പൂർത്തിയായി'],
    estPrefix: 'ഏകദേശം',
    estimatedCompletion: 'പ്രതീക്ഷിക്കുന്ന പൂർത്തീകരണം',
    completedOn: 'പൂർത്തിയായ തീയതി',
    pendingNote: 'പേയ്‌മെന്റ് സ്ഥിരീകരിച്ചു. ടീം ഓർഡർ സ്വീകരിക്കാൻ കാത്തിരിക്കുന്നു.',
    inProgressNote: 'നിങ്ങളുടെ ഓർഡർ ടീമിന് നൽകിയിട്ടുണ്ട്, നടപടികൾ പുരോഗമിക്കുന്നു.',
    completedPdfNote: 'ഓർഡർ പൂർത്തിയായി. അവസാന PDF താഴെ ഡൗൺലോഡ് ചെയ്യാം.',
  },
  pa: {
    defaultSteps: ['ਦਸਤਾਵੇਜ਼ ਤੇ ਵੇਰਵੇ', 'ਭੁਗਤਾਨ', 'ਟੀਮ ਨਿਯੁਕਤ', 'ਪ੍ਰੋਸੈੱਸਡ', 'ਮੁਕੰਮਲ'],
    shortSteps: ['ਦਸਤਾਵੇਜ਼ ਤੇ ਵੇਰਵੇ', 'ਭੁਗਤਾਨ', 'ਟੀਮ ਨਿਯੁਕਤ', 'ਪ੍ਰੋਸੈੱਸਡ', 'ਮੁਕੰਮਲ'],
    estPrefix: 'ਅੰਦਾਜ਼ਾ',
    estimatedCompletion: 'ਅੰਦਾਜ਼ਨ ਮੁਕੰਮਲ ਮਿਤੀ',
    completedOn: 'ਮੁਕੰਮਲ ਮਿਤੀ',
    pendingNote: 'ਭੁਗਤਾਨ ਤਸਦੀਕ ਹੋ ਗਿਆ। ਟੀਮ ਵੱਲੋਂ ਆਰਡਰ ਸਵੀਕਾਰ ਕਰਨ ਦੀ ਉਡੀਕ ਹੈ।',
    inProgressNote: 'ਤੁਹਾਡਾ ਆਰਡਰ ਟੀਮ ਨੂੰ ਸੌਂਪਿਆ ਗਿਆ ਹੈ ਅਤੇ ਕੰਮ ਜਾਰੀ ਹੈ।',
    completedPdfNote: 'ਤੁਹਾਡਾ ਆਰਡਰ ਮੁਕੰਮਲ ਹੋ ਗਿਆ ਹੈ। ਅੰਤਿਮ PDF ਹੇਠਾਂ ਡਾਊਨਲੋਡ ਲਈ ਉਪਲਬਧ ਹੈ।',
  },
  or: {
    defaultSteps: ['ନଥି ଓ ବିବରଣୀ', 'ପେମେଣ୍ଟ', 'ଟିମ୍ ନିଯୁକ୍ତ', 'ପ୍ରୋସେସ୍ଡ୍', 'ସମ୍ପୂର୍ଣ୍ଣ'],
    shortSteps: ['ନଥି ଓ ବିବରଣୀ', 'ପେମେଣ୍ଟ', 'ଟିମ୍ ନିଯୁକ୍ତ', 'ପ୍ରୋସେସ୍ଡ୍', 'ସମ୍ପୂର୍ଣ୍ଣ'],
    estPrefix: 'ଆନୁମାନିକ',
    estimatedCompletion: 'ଆନୁମାନିକ ସମାପ୍ତି',
    completedOn: 'ସମ୍ପୂର୍ଣ୍ଣ ତାରିଖ',
    pendingNote: 'ପେମେଣ୍ଟ ଯାଞ୍ଚ ହୋଇଛି। ଟିମ୍ ଅର୍ଡର ଗ୍ରହଣ କରିବାକୁ ଅପେକ୍ଷା କରାଯାଇଛି।',
    inProgressNote: 'ଆପଣଙ୍କ ଅର୍ଡର ଟିମ୍‌କୁ ଦିଆଯାଇଛି ଏବଂ କାମ ଚାଲିଛି।',
    completedPdfNote: 'ଆପଣଙ୍କ ଅର୍ଡର ସମ୍ପୂର୍ଣ୍ଣ ହୋଇଛି। ଅନ୍ତିମ PDF ତଳେ ଡାଉନଲୋଡ୍ ପାଇଁ ଉପଲବ୍ଧ।',
  },
  as: {
    defaultSteps: ['নথি ও বিৱৰণ', 'পেমেণ্ট', 'দল নিযুক্ত', 'প্ৰচেছড', 'সম্পূৰ্ণ'],
    shortSteps: ['নথি ও বিৱৰণ', 'পেমেণ্ট', 'দল নিযুক্ত', 'প্ৰচেছড', 'সম্পূৰ্ণ'],
    estPrefix: 'আনুমানিক',
    estimatedCompletion: 'আনুমানিক সমাপ্তি',
    completedOn: 'সম্পূৰ্ণ তাৰিখ',
    pendingNote: 'পেমেণ্ট নিশ্চিত হৈছে। দলে অৰ্ডাৰ গ্ৰহণ কৰাৰ অপেক্ষাত আছে।',
    inProgressNote: 'আপোনাৰ অৰ্ডাৰ দলক অৰ্পণ কৰা হৈছে আৰু কাম চলি আছে।',
    completedPdfNote: 'আপোনাৰ অৰ্ডাৰ সম্পূৰ্ণ হৈছে। চূড়ান্ত PDF তলত ডাউনলোড কৰিব পাৰিব।',
  },
  ur: {
    defaultSteps: ['دستاویز و تفصیل', 'ادائیگی', 'ٹیم مقرر', 'پراسیسڈ', 'مکمل'],
    shortSteps: ['دستاویز و تفصیل', 'ادائیگی', 'ٹیم مقرر', 'پراسیسڈ', 'مکمل'],
    estPrefix: 'متوقع',
    estimatedCompletion: 'متوقع تکمیل',
    completedOn: 'مکمل ہونے کی تاریخ',
    pendingNote: 'ادائیگی کی تصدیق ہوگئی۔ ٹیم کے آرڈر قبول کرنے کا انتظار ہے۔',
    inProgressNote: 'آپ کا آرڈر ٹیم کو تفویض کر دیا گیا ہے اور کام جاری ہے۔',
    completedPdfNote: 'آپ کا آرڈر مکمل ہوگیا ہے۔ حتمی PDF نیچے ڈاؤن لوڈ کے لیے دستیاب ہے۔',
  },
  mai: {
    defaultSteps: ['दस्तावेज़ ओ विवरण', 'भुगतान', 'टीम नियुक्त', 'प्रोसेस्ड', 'पूर्ण'],
    shortSteps: ['दस्तावेज़ ओ विवरण', 'भुगतान', 'टीम नियुक्त', 'प्रोसेस्ड', 'पूर्ण'],
    estPrefix: 'अनुमान',
    estimatedCompletion: 'अनुमानित पूर्णता',
    completedOn: 'पूर्ण तिथि',
    pendingNote: 'भुगतान सत्यापित। टीम द्वारा ऑर्डर स्वीकार करबाक प्रतीक्षा अछि।',
    inProgressNote: 'अहाँक ऑर्डर टीम केँ सौंपल गेल अछि आ काज चलि रहल अछि।',
    completedPdfNote: 'अहाँक ऑर्डर पूर्ण भ गेल अछि। अंतिम PDF नीचाँ डाउनलोड लेल उपलब्ध अछि।',
  },
  kok: {
    defaultSteps: ['कागद आनी तपशील', 'पेमेंट', 'टीम नेमिल्ली', 'प्रोसेस्ड', 'पूर्ण'],
    shortSteps: ['कागद आनी तपशील', 'पेमेंट', 'टीम नेमिल्ली', 'प्रोसेस्ड', 'पूर्ण'],
    estPrefix: 'अंदाजे',
    estimatedCompletion: 'अंदाजे पूर्णता',
    completedOn: 'पूर्ण दिनांक',
    pendingNote: 'पेमेंट सत्यापित. टीम ऑर्डर स्विकारपाची वाट पळेता.',
    inProgressNote: 'तुमची ऑर्डर टीमीक दिल्या आनी काम चालू आसा.',
    completedPdfNote: 'तुमची ऑर्डर पूर्ण जाल्या. अंतिम PDF सकयल डाउनलोड करूंक मेळटा.',
  },
};

function extractShortDateFromLabel(label?: string): string | null {
  if (!label) return null;
  const match = label.match(/(\d{1,2}\s+[A-Za-z]{3})/);
  return match ? match[1] : null;
}

function formatFullDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = date.toLocaleString('en-US', {month: 'short'});
  return `${day} ${month} ${date.getFullYear()}`;
}

/**
 * Service-Configurable, Voter-ID Style Scrollable Horizontal Stepper:
 * - Default 5 steps: 1. Docs & Details -> 2. Paid -> 3. Team Assigned -> 4. Processed -> 5. Completed
 * - Supports per-service step overrides via `SERVICE_STEPPER_CONFIGS`.
 * - Smooth left-right scrolling on mobile with zero text clipping.
 * - Shows actual date under completed steps and estimated date ("Est. ...") under upcoming steps.
 * - Dynamic color-matched summary box directly below the stepper (Pending=red, In Progress=orange, Completed=green).
 */
export const FiveStepHorizontalTracker: React.FC<FiveStepHorizontalTrackerProps> = ({
  tracker,
  status,
  compact = false,
  adminHandler = 'unassigned',
  stepDates,
  estimatedCompletionDate,
  orderCreatedAtMs,
  orderCreatedAtLabel,
  categorySlug = 'pan-card',
  serviceSlug = '',
  statusNote,
  finalOutputName,
}) => {
  const {locale, t} = useLocalization();
  const labels = TRACKER_UI_LABELS[locale] ?? TRACKER_UI_LABELS.en;

  const serviceConfig =
    SERVICE_STEPPER_CONFIGS[serviceSlug] ?? SERVICE_STEPPER_CONFIGS[categorySlug];

  const baseMs =
    orderCreatedAtMs && Number.isFinite(orderCreatedAtMs) ? orderCreatedAtMs : Date.now();
  const baseShortDate =
    extractShortDateFromLabel(orderCreatedAtLabel) ?? formatShortDayMonth(new Date(baseMs));
  const estDays =
    serviceConfig?.estimatedDays ?? estimateServiceCompletionDays(categorySlug, serviceSlug);
  const estTeamAssignedDate = formatShortDayMonth(addWorkingDays(baseMs, 1));
  const estProcessedDate = formatShortDayMonth(
    addWorkingDays(baseMs, Math.max(2, estDays - 1))
  );
  const estReadyDateObj = addWorkingDays(baseMs, estDays);
  const estReadyShortDate = formatShortDayMonth(estReadyDateObj);
  const estReadyFullDate = estimatedCompletionDate || formatFullDate(estReadyDateObj);

  const displayBucket = getChildDisplayStatus({status, adminHandler, tracker});
  const isCompleted = displayBucket === 'completed';
  const isInProgress = displayBucket === 'in_progress';
  const isPending = displayBucket === 'pending';
  const isNeedInfo = status === 'Need Information';
  const isExternalProcessing = status === 'External Processing';

  const localizeDate = (raw: string | undefined, fallbackShort: string, isDone: boolean): string => {
    if (raw && raw.trim()) {
      const trimmed = raw.trim();
      if (isDone) {
        return trimmed.replace(/^Est\.?\s*/i, '');
      }
      if (/^Est\.?\s*/i.test(trimmed)) {
        return `${labels.estPrefix} ${trimmed.replace(/^Est\.?\s*/i, '')}`;
      }
      return `${labels.estPrefix} ${trimmed}`;
    }
    return isDone ? fallbackShort : `${labels.estPrefix} ${fallbackShort}`;
  };

  const docsAndDetailsDone = tracker.documentsUploaded && tracker.detailsCompleted;
  const paidDone = tracker.paymentCompleted;
  const teamAssignedDone =
    adminHandler === 'owner' ||
    tracker.teamProcessing ||
    status === 'Processing' ||
    status === 'External Processing' ||
    status === 'Need Information' ||
    status === 'Completed' ||
    tracker.finalOutputReady;
  const processedDone =
    status === 'Completed' || tracker.finalOutputReady || status === 'External Processing';
  const completedDone = status === 'Completed' || tracker.finalOutputReady;

  const customSteps = serviceConfig?.steps;
  const stepNames: [string, string, string, string, string] = customSteps && customSteps.length === 5
    ? [
        customSteps[0].label,
        customSteps[1].label,
        customSteps[2].label,
        customSteps[3].label,
        customSteps[4].label,
      ]
    : labels.defaultSteps;

  const steps: Array<{
    key: string;
    label: string;
    done: boolean;
    dateLabel: string;
  }> = [
    {
      key: 'docs_details',
      label: stepNames[0],
      done: docsAndDetailsDone,
      dateLabel: localizeDate(
        stepDates?.documentsUploaded || stepDates?.detailsCompleted,
        baseShortDate,
        docsAndDetailsDone
      ),
    },
    {
      key: 'paid',
      label: stepNames[1],
      done: paidDone,
      dateLabel: localizeDate(stepDates?.paymentCompleted, baseShortDate, paidDone),
    },
    {
      key: 'team_assigned',
      label: stepNames[2],
      done: teamAssignedDone,
      dateLabel: localizeDate(
        stepDates?.teamProcessing,
        estTeamAssignedDate,
        teamAssignedDone
      ),
    },
    {
      key: 'processed',
      label: stepNames[3],
      done: processedDone,
      dateLabel: localizeDate(
        stepDates?.processed ?? (processedDone ? stepDates?.finalOutputReady || stepDates?.teamProcessing : undefined),
        estProcessedDate,
        processedDone
      ),
    },
    {
      key: 'completed',
      label: stepNames[4],
      done: completedDone,
      dateLabel: localizeDate(
        stepDates?.finalOutputReady,
        estReadyShortDate,
        completedDone
      ),
    },
  ];

  const activeIndex = steps.findIndex((s) => !s.done);

  const summaryHeadline = isCompleted
    ? `${labels.completedOn}: ${
        stepDates?.finalOutputReady && !/^Est\.?/i.test(stepDates.finalOutputReady)
          ? estReadyFullDate
          : formatFullDate(new Date(baseMs))
      }`
    : `${labels.estimatedCompletion}: ${estReadyFullDate}`;

  const resolvedNote =
    isCompleted
      ? statusNote || labels.completedPdfNote
      : isInProgress
        ? statusNote || labels.inProgressNote
        : statusNote || labels.pendingNote;

  return (
    <div className="min-w-0 w-full space-y-4">
      {/* Left-right scrollable horizontal stepper on mobile (zero clipping) */}
      <div
        className="w-full overflow-x-auto no-scrollbar scroll-smooth pb-1"
        role="region"
        aria-label="Order progress tracker"
      >
        <ol
          className={`flex items-start justify-between ${
            compact ? 'min-w-[490px]' : 'min-w-[540px]'
          } sm:min-w-full w-full`}
        >
          {steps.map((step, index) => {
            const isLast = index === steps.length - 1;
            const isActive = index === activeIndex;
            const nextDone = !isLast && steps[index + 1].done;
            const nextActive = !isLast && index + 1 === activeIndex;

            const connectorClass =
              step.done && nextDone
                ? 'bg-emerald-600'
                : step.done && nextActive
                  ? isPending
                    ? 'bg-gradient-to-r from-emerald-500 to-red-400'
                    : 'bg-gradient-to-r from-emerald-500 to-orange-400'
                  : step.done
                    ? 'bg-emerald-300'
                    : 'bg-slate-200';

            const circleClass = step.done
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : isActive
                ? isPending
                  ? 'border-red-500 bg-red-50 text-red-700 ring-4 ring-red-100'
                  : 'border-orange-500 bg-orange-50 text-orange-700 ring-4 ring-orange-100'
                : 'border-slate-200 bg-slate-50 text-slate-400';

            const titleClass = step.done
              ? 'text-[#0D2554] font-semibold'
              : isActive
                ? isPending
                  ? 'text-red-700 font-semibold'
                  : 'text-orange-700 font-semibold'
                : 'text-slate-400 font-medium';

            const dateClass = step.done
              ? 'text-emerald-700 font-medium'
              : isActive
                ? isPending
                  ? 'text-red-600 font-medium'
                  : 'text-orange-600 font-medium'
                : 'text-slate-400';

            return (
              <li
                key={step.key}
                title={
                  isLast && finalOutputName
                    ? `${step.label} — ${finalOutputName}`
                    : step.label
                }
                className="relative flex min-w-0 flex-1 flex-col items-center px-1.5 text-center"
                aria-current={isActive ? 'step' : undefined}
              >
                {/* Connecting line between step centers */}
                {!isLast && (
                  <div
                    aria-hidden="true"
                    className={`absolute start-1/2 w-full h-[2.5px] rounded-full transition-colors ${
                      compact ? 'top-[13px] sm:top-[15px]' : 'top-[15px] sm:top-[17px]'
                    } ${connectorClass}`}
                  />
                )}

                {/* Step Circle */}
                <div
                  className={`relative z-10 flex items-center justify-center rounded-full border-2 font-bold tabular-nums transition-colors ${
                    compact
                      ? 'h-7 w-7 sm:h-8 sm:w-8 text-[11px] sm:text-xs'
                      : 'h-8 w-8 sm:h-9 sm:w-9 text-xs'
                  } ${circleClass}`}
                >
                  {step.done ? (
                    <Check
                      className={compact ? 'h-3.5 w-3.5 stroke-[2.75]' : 'h-4 w-4 stroke-[2.75]'}
                      aria-hidden="true"
                    />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                  <span className="sr-only">
                    {step.label}: {step.done ? t.tracker.completedLabel : t.tracker.pendingLabel}
                  </span>
                </div>

                {/* Step Label (clean horizontal, zero clipping) */}
                <span
                  className={`mt-2 text-[11.5px] sm:text-xs leading-tight whitespace-nowrap ${titleClass}`}
                >
                  {step.label}
                </span>

                {/* Actual or Estimated Date directly underneath every step */}
                <span
                  className={`mt-1 text-[10.5px] sm:text-[11px] tabular-nums whitespace-nowrap ${dateClass}`}
                >
                  {step.dateLabel}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* External Processing Banner */}
      {isExternalProcessing && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-orange-200 bg-orange-50/75 px-3.5 py-2.5 text-xs text-orange-950"
        >
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-semibold text-orange-900">{t.tracker.externalProcessingBanner}</p>
            <p className="mt-0.5 text-orange-800">{t.tracker.externalProcessingDetail}</p>
          </div>
        </div>
      )}

      {/* Clean Estimated Completion & Status Summary Box directly below stepper */}
      {!compact && (
        <div
          className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 ${
            isCompleted
              ? 'border-emerald-200 bg-emerald-50/75'
              : isPending
                ? 'border-red-200/90 bg-red-50/60'
                : isNeedInfo
                  ? 'border-amber-200 bg-amber-50/75'
                  : 'border-orange-200/90 bg-orange-50/60'
          }`}
        >
          {isCompleted ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
          ) : isPending ? (
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          ) : isNeedInfo ? (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
          ) : (
            <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" aria-hidden="true" />
          )}

          <div className="min-w-0 space-y-0.5">
            <p
              className={`text-sm font-bold ${
                isCompleted
                  ? 'text-emerald-950'
                  : isPending
                    ? 'text-red-950'
                    : isNeedInfo
                      ? 'text-amber-950'
                      : 'text-orange-950'
              }`}
            >
              {summaryHeadline}
            </p>
            <p
              className={`text-xs leading-relaxed ${
                isCompleted
                  ? 'text-emerald-800'
                  : isPending
                    ? 'text-red-800'
                    : isNeedInfo
                      ? 'text-amber-900'
                      : 'text-orange-800'
              }`}
            >
              {resolvedNote}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
