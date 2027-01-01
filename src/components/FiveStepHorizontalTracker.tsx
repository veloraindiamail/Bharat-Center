import React from 'react';
import {AlertCircle, CalendarClock, Check, CheckCircle2, Clock} from 'lucide-react';
import type {MockChildServiceOrder, OrderStatus, TrackerStepState} from '../data/mockPreviewData';
import {
  addWorkingDays,
  estimateServiceCompletionDays,
  formatShortDayMonth,
} from '../data/orderRepository';
import {useLocalization} from '../i18n/LocalizationContext';

interface FiveStepHorizontalTrackerProps {
  tracker: TrackerStepState;
  status: OrderStatus;
  compact?: boolean;
  /** Optional dynamic step dates saved on the Firestore child order (actual or estimated). */
  stepDates?: MockChildServiceOrder['stepDates'];
  /** Optional overall estimated/actual completion date (e.g., "10 Jan 2027"). */
  estimatedCompletionDate?: string;
  /** Order creation timestamp (ms) used to compute realistic fallback dates when stepDates are absent. */
  orderCreatedAtMs?: number;
  /** Order creation label (e.g., "01 Jan 2027, 07:32 PM") used as fallback date for initial steps. */
  orderCreatedAtLabel?: string;
  /** Service category slug for realistic SLA day estimates. */
  categorySlug?: string;
  /** Service slug for realistic SLA day estimates. */
  serviceSlug?: string;
  /** Current status note shown inside the summary box directly below the stepper. */
  statusNote?: string;
}

interface TrackerUiLabels {
  shortSteps: [string, string, string, string, string];
  estPrefix: string;
  estimatedCompletion: string;
  completedOn: string;
}

const TRACKER_UI_LABELS: Record<string, TrackerUiLabels> = {
  en: {
    shortSteps: ['Docs', 'Details', 'Paid', 'Team', 'Ready'],
    estPrefix: 'Est.',
    estimatedCompletion: 'Estimated Completion',
    completedOn: 'Completed on',
  },
  hi: {
    shortSteps: ['दस्तावेज़', 'विवरण', 'भुगतान', 'टीम', 'तैयार'],
    estPrefix: 'अनुमान',
    estimatedCompletion: 'अनुमानित पूर्णता',
    completedOn: 'पूर्ण तिथि',
  },
  mr: {
    shortSteps: ['कागदपत्रे', 'तपशील', 'पेमेंट', 'टीम', 'तयार'],
    estPrefix: 'अंदाजे',
    estimatedCompletion: 'अंदाजे पूर्णता',
    completedOn: 'पूर्ण दिनांक',
  },
  bn: {
    shortSteps: ['নথি', 'তথ্য', 'পেমেন্ট', 'টিম', 'প্রস্তুত'],
    estPrefix: 'আনুমানিক',
    estimatedCompletion: 'আনুমানিক সমাপ্তি',
    completedOn: 'সম্পন্ন হয়েছে',
  },
  ta: {
    shortSteps: ['ஆவணம்', 'விவரம்', 'கட்டணம்', 'குழு', 'தயார்'],
    estPrefix: 'மதிப்பு',
    estimatedCompletion: 'எதிர்பார்க்கப்படும் நிறைவு',
    completedOn: 'முடிந்த தேதி',
  },
  te: {
    shortSteps: ['పత్రాలు', 'వివరాలు', 'చెల్లింపు', 'టీమ్', 'సిద్ధం'],
    estPrefix: 'అంచనా',
    estimatedCompletion: 'అంచనా పూర్తి తేదీ',
    completedOn: 'పూర్తయిన తేదీ',
  },
  gu: {
    shortSteps: ['દસ્તાવેજ', 'વિગત', 'ચુકવણી', 'ટીમ', 'તૈયાર'],
    estPrefix: 'અંદાજે',
    estimatedCompletion: 'અંદાજિત પૂર્ણતા',
    completedOn: 'પૂર્ણ તારીખ',
  },
  kn: {
    shortSteps: ['ದಾಖಲೆ', 'ವಿವರ', 'ಪಾವತಿ', 'ತಂಡ', 'ಸಿದ್ಧ'],
    estPrefix: 'ಅಂದಾಜು',
    estimatedCompletion: 'ಅಂದಾಜು ಪೂರ್ಣಗೊಳಿಸುವಿಕೆ',
    completedOn: 'ಪೂರ್ಣಗೊಂಡ ದಿನಾಂಕ',
  },
  ml: {
    shortSteps: ['രേഖകൾ', 'വിവരം', 'പണമടപ്പ്', 'ടീം', 'തയ്യാർ'],
    estPrefix: 'ഏകദേശം',
    estimatedCompletion: 'പ്രതീക്ഷിക്കുന്ന പൂർത്തീകരണം',
    completedOn: 'പൂർത്തിയായ തീയതി',
  },
  pa: {
    shortSteps: ['ਦਸਤਾਵੇਜ਼', 'ਵੇਰਵੇ', 'ਭੁਗਤਾਨ', 'ਟੀਮ', 'ਤਿਆਰ'],
    estPrefix: 'ਅੰਦਾਜ਼ਾ',
    estimatedCompletion: 'ਅੰਦਾਜ਼ਨ ਮੁਕੰਮਲ ਮਿਤੀ',
    completedOn: 'ਮੁਕੰਮਲ ਮਿਤੀ',
  },
  or: {
    shortSteps: ['ନଥି', 'ବିବରଣୀ', 'ପେମେଣ୍ଟ', 'ଟିମ୍', 'ପ୍ରସ୍ତୁତ'],
    estPrefix: 'ଆନୁମାନିକ',
    estimatedCompletion: 'ଆନୁମାନିକ ସମାପ୍ତି',
    completedOn: 'ସମ୍ପୂର୍ଣ୍ଣ ତାରିଖ',
  },
  as: {
    shortSteps: ['নথি', 'বিৱৰণ', 'পেমেণ্ট', 'দল', 'প্ৰস্তুত'],
    estPrefix: 'আনুমানিক',
    estimatedCompletion: 'আনুমানিক সমাপ্তি',
    completedOn: 'সম্পূৰ্ণ তাৰিখ',
  },
  ur: {
    shortSteps: ['دستاویز', 'تفصیل', 'ادائیگی', 'ٹیم', 'تیار'],
    estPrefix: 'متوقع',
    estimatedCompletion: 'متوقع تکمیل',
    completedOn: 'مکمل ہونے کی تاریخ',
  },
  mai: {
    shortSteps: ['दस्तावेज़', 'विवरण', 'भुगतान', 'टीम', 'तैयार'],
    estPrefix: 'अनुमान',
    estimatedCompletion: 'अनुमानित पूर्णता',
    completedOn: 'पूर्ण तिथि',
  },
  kok: {
    shortSteps: ['कागद', 'तपशील', 'पेमेंट', 'टीम', 'तयार'],
    estPrefix: 'अंदाजे',
    estimatedCompletion: 'अंदाजे पूर्णता',
    completedOn: 'पूर्ण दिनांक',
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
 * Voter-ID Style Scrollable Horizontal Five-Step Order Tracker:
 * - Left-right scrollable on mobile with smooth horizontal scroll & generous spacing.
 * - Shows actual date under completed steps and estimated date ("Est. ...") under upcoming steps.
 * - Dynamically swaps from estimated to actual/updated dates as Firestore/Admin updates progress.
 * - Renders an Estimated Completion & Status summary box directly below the stepper on full views.
 */
export const FiveStepHorizontalTracker: React.FC<FiveStepHorizontalTrackerProps> = ({
  tracker,
  status,
  compact = false,
  stepDates,
  estimatedCompletionDate,
  orderCreatedAtMs,
  orderCreatedAtLabel,
  categorySlug = 'pan-card',
  serviceSlug = '',
  statusNote,
}) => {
  const {locale, t} = useLocalization();
  const labels = TRACKER_UI_LABELS[locale] ?? TRACKER_UI_LABELS.en;

  const baseMs = orderCreatedAtMs && Number.isFinite(orderCreatedAtMs) ? orderCreatedAtMs : Date.now();
  const baseShortDate =
    extractShortDateFromLabel(orderCreatedAtLabel) ?? formatShortDayMonth(new Date(baseMs));
  const estDays = estimateServiceCompletionDays(categorySlug, serviceSlug);
  const estTeamDate = formatShortDayMonth(addWorkingDays(baseMs, 1));
  const estReadyDateObj = addWorkingDays(baseMs, estDays);
  const estReadyShortDate = formatShortDayMonth(estReadyDateObj);
  const estReadyFullDate = estimatedCompletionDate || formatFullDate(estReadyDateObj);

  const localizeEstDate = (raw: string | undefined, fallbackShort: string, isDone: boolean): string => {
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

  const steps: Array<{
    key: keyof TrackerStepState;
    shortCaption: string;
    caption: string;
    done: boolean;
    dateLabel: string;
  }> = [
    {
      key: 'documentsUploaded',
      shortCaption: labels.shortSteps[0],
      caption: t.tracker.step1,
      done: tracker.documentsUploaded,
      dateLabel: localizeEstDate(stepDates?.documentsUploaded, baseShortDate, tracker.documentsUploaded),
    },
    {
      key: 'detailsCompleted',
      shortCaption: labels.shortSteps[1],
      caption: t.tracker.step2,
      done: tracker.detailsCompleted,
      dateLabel: localizeEstDate(stepDates?.detailsCompleted, baseShortDate, tracker.detailsCompleted),
    },
    {
      key: 'paymentCompleted',
      shortCaption: labels.shortSteps[2],
      caption: t.tracker.step3,
      done: tracker.paymentCompleted,
      dateLabel: localizeEstDate(stepDates?.paymentCompleted, baseShortDate, tracker.paymentCompleted),
    },
    {
      key: 'teamProcessing',
      shortCaption: labels.shortSteps[3],
      caption: t.tracker.step4,
      done: tracker.teamProcessing,
      dateLabel: localizeEstDate(stepDates?.teamProcessing, estTeamDate, tracker.teamProcessing),
    },
    {
      key: 'finalOutputReady',
      shortCaption: labels.shortSteps[4],
      caption: t.tracker.step5,
      done: tracker.finalOutputReady,
      dateLabel: localizeEstDate(stepDates?.finalOutputReady, estReadyShortDate, tracker.finalOutputReady),
    },
  ];

  const activeIndex = steps.findIndex((s) => !s.done);
  const allCompleted = activeIndex === -1 || status === 'Completed';
  const isExternalProcessing = status === 'External Processing';
  const isNeedInfo = status === 'Need Information';

  const summaryHeadline = allCompleted
    ? `${labels.completedOn}: ${
        stepDates?.finalOutputReady && !/^Est\.?/i.test(stepDates.finalOutputReady)
          ? estReadyFullDate
          : formatFullDate(new Date(baseMs))
      }`
    : `${labels.estimatedCompletion}: ${estReadyFullDate}`;

  return (
    <div className="min-w-0 w-full space-y-4">
      {/* Left-right scrollable horizontal stepper on mobile */}
      <div
        className="w-full overflow-x-auto no-scrollbar scroll-smooth pb-1"
        role="region"
        aria-label="Order progress tracker"
      >
        <ol
          className={`flex items-start justify-between ${
            compact ? 'min-w-[460px]' : 'min-w-[540px]'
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
                  ? isNeedInfo
                    ? 'bg-gradient-to-r from-emerald-500 to-amber-400'
                    : 'bg-gradient-to-r from-emerald-500 to-[#1662D4]'
                  : step.done
                    ? 'bg-emerald-300'
                    : 'bg-slate-200';

            const circleClass = step.done
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : isActive
                ? isNeedInfo
                  ? 'border-amber-500 bg-amber-50 text-amber-700 ring-4 ring-amber-100'
                  : 'border-[#1662D4] bg-white text-[#1662D4] ring-4 ring-[#1662D4]/15'
                : 'border-slate-200 bg-slate-50 text-slate-400';

            const titleClass = step.done
              ? 'text-[#0D2554] font-semibold'
              : isActive
                ? isNeedInfo
                  ? 'text-amber-700 font-semibold'
                  : 'text-[#1662D4] font-semibold'
                : 'text-slate-400 font-medium';

            const dateClass = step.done
              ? 'text-emerald-700 font-medium'
              : isActive
                ? isNeedInfo
                  ? 'text-amber-700 font-medium'
                  : 'text-[#1662D4] font-medium'
                : 'text-slate-400';

            return (
              <li
                key={step.key}
                title={step.caption}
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
                    {step.caption}: {step.done ? t.tracker.completedLabel : t.tracker.pendingLabel}
                  </span>
                </div>

                {/* Step Label */}
                <span
                  className={`mt-2 text-xs leading-tight whitespace-nowrap sm:hidden ${titleClass}`}
                >
                  {step.shortCaption}
                </span>
                <span
                  className={`mt-2 hidden sm:block max-w-[116px] text-center text-[11.5px] leading-snug ${titleClass}`}
                >
                  {step.caption}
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
          className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/75 px-3.5 py-2.5 text-xs text-amber-950"
        >
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-semibold text-amber-900">{t.tracker.externalProcessingBanner}</p>
            <p className="mt-0.5 text-amber-800">{t.tracker.externalProcessingDetail}</p>
          </div>
        </div>
      )}

      {/* Clean Estimated Completion & Status Summary Box directly below stepper */}
      {!compact && (
        <div
          className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 ${
            allCompleted
              ? 'border-emerald-200 bg-emerald-50/75'
              : isNeedInfo
                ? 'border-amber-200 bg-amber-50/75'
                : 'border-[#DCE8FA] bg-[#F3F8FF]'
          }`}
        >
          {allCompleted ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
          ) : isNeedInfo ? (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
          ) : (
            <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-[#1662D4]" aria-hidden="true" />
          )}

          <div className="min-w-0 space-y-0.5">
            <p
              className={`text-sm font-bold ${
                allCompleted
                  ? 'text-emerald-950'
                  : isNeedInfo
                    ? 'text-amber-950'
                    : 'text-[#0D2554]'
              }`}
            >
              {summaryHeadline}
            </p>
            <p
              className={`text-xs leading-relaxed ${
                allCompleted
                  ? 'text-emerald-800'
                  : isNeedInfo
                    ? 'text-amber-900'
                    : 'text-[#475569]'
              }`}
            >
              {statusNote || t.tracker.step4Note}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
