import React from 'react';
import {AlertTriangle, Check, Clock} from 'lucide-react';
import type {OrderStatus, TrackerStepState} from '../data/mockPreviewData';
import {useLocalization} from '../i18n/LocalizationContext';

interface FiveStepHorizontalTrackerProps {
  tracker: TrackerStepState;
  status: OrderStatus;
  compact?: boolean;
}

/**
 * Section 13 Strict Horizontal Five-Step Order Tracker:
 * - Always a horizontal line connecting five circles/ticks.
 * - Green means completed; grey means pending.
 * - Captions sit strictly underneath.
 * - Preserves horizontal orientation on small mobile screens via compact spacing / horizontal scroll (never vertical).
 */
export const FiveStepHorizontalTracker: React.FC<FiveStepHorizontalTrackerProps> = ({
  tracker,
  status,
  compact = false,
}) => {
  const {t} = useLocalization();

  const steps = [
    {key: 'documentsUploaded', caption: t.tracker.step1, done: tracker.documentsUploaded},
    {key: 'detailsCompleted', caption: t.tracker.step2, done: tracker.detailsCompleted},
    {key: 'paymentCompleted', caption: t.tracker.step3, done: tracker.paymentCompleted},
    {key: 'teamProcessing', caption: t.tracker.step4, done: tracker.teamProcessing},
    {key: 'finalOutputReady', caption: t.tracker.step5, done: tracker.finalOutputReady},
  ];

  const isExternalProcessing = status === 'External Processing';

  return (
    <div className="min-w-0 max-w-full space-y-3">
      <div className="w-full max-w-full overflow-x-auto pb-1" role="region" aria-label="Order progress tracker">
        <ol
          className={`flex items-start justify-between ${compact ? 'min-w-[440px]' : 'min-w-[500px]'} w-full`}
        >
          {steps.map((step, index) => {
            const isLast = index === steps.length - 1;
            const nextDone = !isLast && steps[index + 1].done;
            const connectorActive = step.done && nextDone;

            return (
              <li
                key={step.key}
                className="relative flex flex-1 flex-col items-center text-center"
                aria-current={step.done ? undefined : 'step'}
              >
                {/* Connecting horizontal line to the next step */}
                {!isLast && (
                  <div
                    aria-hidden="true"
                    className={`absolute top-4 start-1/2 w-full h-0.5 transition-colors ${
                      connectorActive
                        ? 'bg-emerald-600'
                        : step.done
                          ? 'bg-emerald-300'
                          : 'bg-slate-200'
                    }`}
                  />
                )}

                {/* Circle / Tick Node */}
                <div
                  className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors ${
                    step.done
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-slate-300 bg-white text-slate-400'
                  }`}
                >
                  {step.done ? (
                    <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  ) : (
                    <span className="tabular-nums">{index + 1}</span>
                  )}
                  <span className="sr-only">
                    {step.caption}: {step.done ? t.tracker.completedLabel : t.tracker.pendingLabel}
                  </span>
                </div>

                {/* Caption strictly underneath */}
                <span
                  className={`mt-2 max-w-[96px] text-[11px] leading-snug font-medium ${
                    step.done ? 'text-slate-900' : 'text-slate-500'
                  }`}
                >
                  {step.caption}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {isExternalProcessing && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-950"
        >
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <p className="font-semibold text-amber-900">{t.tracker.externalProcessingBanner}</p>
            <p className="mt-0.5 text-amber-800">{t.tracker.externalProcessingDetail}</p>
          </div>
        </div>
      )}

      {!compact && (
        <p className="flex items-start gap-1.5 text-xs text-slate-500">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>{t.tracker.step4Note}</span>
        </p>
      )}
    </div>
  );
};
