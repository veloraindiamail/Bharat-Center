import React from 'react';
import {AlertCircle, CheckCircle2, Clock, FileEdit, HelpCircle, XCircle} from 'lucide-react';
import type {OrderStatus} from '../data/mockPreviewData';
import {useLocalization} from '../i18n/LocalizationContext';

interface StatusLabelProps {
  status: OrderStatus;
}

/**
 * Accessible localized status display: always pairs an explicit icon + text label.
 */
export const StatusLabel: React.FC<StatusLabelProps> = ({status}) => {
  const {t} = useLocalization();

  const label = (() => {
    switch (status) {
      case 'Draft':
        return t.status.draft;
      case 'Payment Pending':
        return t.status.paymentPending;
      case 'Pending':
        return t.status.pending;
      case 'Submitted':
        return t.status.submitted;
      case 'Under Review':
        return t.status.underReview;
      case 'Need Information':
        return t.status.needInformation;
      case 'Processing':
        return t.status.processing;
      case 'External Processing':
        return t.status.externalProcessing;
      case 'Completed':
        return t.status.completed;
      case 'Rejected / Unable to Process':
        return t.status.rejected;
      case 'Cancelled':
        return t.status.cancelled;
      default:
        return status;
    }
  })();

  switch (status) {
    case 'Completed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Need Information':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Pending':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'External Processing':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#132F57] whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Processing':
    case 'Under Review':
    case 'Submitted':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Rejected / Unable to Process':
    case 'Cancelled':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
          <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Draft':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap">
          <FileEdit className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
          <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
  }
};
