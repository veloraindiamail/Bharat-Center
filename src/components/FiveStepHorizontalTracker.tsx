import React from 'react';
import {AlertTriangle, Check, Clock} from 'lucide-react';
import type {OrderStatus, TrackerStepState} from '../data/mockPreviewData';
import {useLocalization} from '../i18n/LocalizationContext';

interface FiveStepHorizontalTrackerProps {
  tracker: TrackerStepState;
  status: OrderStatus;
  compact?: boolean;
}

const SHORT_STEP_LABELS: Record<string, [string, string, string, string, string]> = {
  en: ['Docs', 'Details', 'Paid', 'Team', 'Ready'],
  hi: ['दस्तावेज़', 'विवरण', 'भुगतान', 'टीम', 'तैयार'],
  mr: ['कागदपत्रे', 'तपशील', 'पेमेंट', 'टीम', 'तयार'],
  bn: ['নথি', 'তথ্য', 'পেমেন্ট', 'টিম', 'প্রস্তুত'],
  ta: ['ஆவணம்', 'விவரம்', 'கட்டணம்', 'குழு', 'தயார்'],
  te: ['పత్రాలు', 'వివరాలు', 'చెల్లింపు', 'టీమ్', 'సిద్ధం'],
  gu: ['દસ્તાવેજ', 'વિગત', 'ચુકવણી', 'ટીમ', 'તૈયાર'],
  kn: ['ದಾಖಲೆ', 'ವಿವರ', 'ಪಾವತಿ', 'ತಂಡ', 'ಸಿದ್ಧ'],
  ml: ['രേഖകൾ', 'വിവരം', 'പണമടപ്പ്', 'ടീം', 'തയ്യാർ'],
  pa: ['ਦਸਤਾਵੇਜ਼', 'ਵੇਰਵੇ', 'ਭੁਗਤਾਨ', 'ਟੀਮ', 'ਤਿਆਰ'],
  or: ['ନଥି', 'ବିବରଣୀ', 'ପେମେଣ୍ଟ', 'ଟିମ୍', 'ପ୍ରସ୍ତୁତ'],
  as: ['নথি', 'বিৱৰণ', 'পেমেণ্ট', 'দল', 'প্ৰস্তুত'],
  ur: ['دستاویز', 'تفصیل', 'ادائیگی', 'ٹیم', 'تیار'],
  mai: ['दस्तावेज़', 'विवरण', 'भुगतान', 'टीम', 'तैयार'],
  kok: ['कागद', 'तपशील', 'पेमेंट', 'टीम', 'तयार'],
};

/**
 * Premium Mobile-First Horizontal Five-Step Order Tracker:
 * - Always renders horizontally inside 100% of mobile viewports with zero clipping or horizontal scroll.
 * - Uses compact localized step labels on narrow screens and full captions on sm+ (plus hover title tooltips).
 * - Clearly distinguishes completed checkmarks, the highlighted active step, and upcoming steps.
 */
export const FiveStepHorizontalTracker: React.FC<FiveStepHorizontalTrackerProps> = ({
  tracker,
  status,
  compact = false,
}) => {
  const {locale, t} = useLocalization();
  const shortLabels = SHORT_STEP_LABELS[locale] ?? SHORT_STEP_LABELS.en;

  const steps = [
    {
      key: 'documentsUploaded',
      shortCaption: shortLabels[0],
      caption: t.tracker.step1,
      done: tracker.documentsUploaded,
    },
    {
      key: 'detailsCompleted',
      shortCaption: shortLabels[1],
      caption: t.tracker.step2,
      done: tracker.detailsCompleted,
    },
    {
      key: 'paymentCompleted',
      shortCaption: shortLabels[2],
      caption: t.tracker.step3,
      done: tracker.paymentCompleted,
    },
    {
      key: 'teamProcessing',
      shortCaption: shortLabels[3],
      caption: t.tracker.step4,
      done: tracker.teamProcessing,
    },
    {
      key: 'finalOutputReady',
      shortCaption: shortLabels[4],
      caption: t.tracker.step5,
      done: tracker.finalOutputReady,
    },
  ];

  const activeIndex = steps.findIndex((s) => !s.done);
  const isExternalProcessing = status === 'External Processing';
  const isNeedInfo = status === 'Need Information';

  return (
    <div className="min-w-0 w-full space-y-3">
      <ol
        className="flex w-full min-w-0 items-start"
        aria-label="Order progress tracker"
      >
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const isActive = index === activeIndex;
          const nextDone = !isLast && steps[index + 1].done;
          const nextActive = !isLast && index + 1 === activeIndex;

          const connectorClass = step.done && nextDone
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

          const labelClass = step.done
            ? 'text-slate-900 font-semibold'
            : isActive
              ? isNeedInfo
                ? 'text-amber-700 font-semibold'
                : 'text-[#1662D4] font-semibold'
              : 'text-slate-400 font-medium';

          return (
            <li
              key={step.key}
              title={step.caption}
              className="relative flex min-w-0 flex-1 flex-col items-center px-0.5 text-center"
              aria-current={isActive ? 'step' : undefined}
            >
              {/* Connecting line between node centers */}
              {!isLast && (
                <div
                  aria-hidden="true"
                  className={`absolute start-1/2 w-full h-[2px] rounded-full transition-colors ${
                    compact ? 'top-[13px] sm:top-[15px]' : 'top-[14px] sm:top-[16px]'
                  } ${connectorClass}`}
                />
              )}

              {/* Step Node */}
              <div
                className={`relative z-10 flex items-center justify-center rounded-full border-2 transition-colors ${
                  compact
                    ? 'h-7 w-7 sm:h-8 sm:w-8 text-[11px] sm:text-xs'
                    : 'h-[30px] w-[30px] sm:h-8 sm:w-8 text-xs'
                } font-bold tabular-nums ${circleClass}`}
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

              {/* Compact label on mobile (zero clipping), full label on sm+ */}
              <span
                className={`mt-1.5 sm:mt-2 block w-full min-w-0 text-center leading-tight sm:hidden text-[10.5px] truncate ${labelClass}`}
              >
                {step.shortCaption}
              </span>
              <span
                className={`mt-2 hidden sm:block max-w-[104px] text-center text-[11px] leading-snug ${labelClass}`}
              >
                {step.caption}
              </span>
            </li>
          );
        })}
      </ol>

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

      {!compact && (
        <p className="flex items-start gap-1.5 text-xs text-slate-500 pt-0.5">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>{t.tracker.step4Note}</span>
        </p>
      )}
    </div>
  );
};
