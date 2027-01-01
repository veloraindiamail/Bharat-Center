import React from 'react';
import {AlertCircle, CheckCircle2, Clock, FileEdit, HelpCircle, XCircle} from 'lucide-react';
import type {MockChildServiceOrder, MockParentOrder, OrderStatus} from '../data/mockPreviewData';
import {useLocalization} from '../i18n/LocalizationContext';

export type CustomerDisplayStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

/**
 * Computes the customer-facing 3-state status:
 * - pending (red): ONLY while the team has not yet viewed/accepted the order.
 * - in_progress (orange): as soon as the team accepts/assigns the order.
 * - completed (green): once fully completed.
 */
export function getChildDisplayStatus(
  child: Pick<MockChildServiceOrder, 'status' | 'adminHandler' | 'tracker'>
): CustomerDisplayStatus {
  if (child.status === 'Completed' || child.tracker?.finalOutputReady) {
    return 'completed';
  }
  if (child.status === 'Rejected / Unable to Process' || child.status === 'Cancelled') {
    return 'cancelled';
  }
  if (
    child.status === 'Processing' ||
    child.status === 'External Processing' ||
    child.status === 'Need Information' ||
    child.tracker?.teamProcessing ||
    child.adminHandler === 'owner'
  ) {
    return 'in_progress';
  }
  return 'pending';
}

export function getParentDisplayStatus(parent: MockParentOrder): CustomerDisplayStatus {
  if (parent.children.length === 0) return 'pending';
  const childStates = parent.children.map((c) => getChildDisplayStatus(c));
  if (childStates.every((s) => s === 'completed')) return 'completed';
  if (childStates.every((s) => s === 'cancelled')) return 'cancelled';
  if (childStates.some((s) => s === 'in_progress' || s === 'completed')) {
    return 'in_progress';
  }
  return 'pending';
}

interface StatusLabelProps {
  status: OrderStatus;
  /** Optional assignment/tracker context so Pending vs In Progress reflects real team acceptance. */
  adminHandler?: MockChildServiceOrder['adminHandler'];
  tracker?: MockChildServiceOrder['tracker'];
  /** Renders as a pill badge matching the Orders list cards. */
  badge?: boolean;
}

/**
 * Accessible localized status display: always pairs an explicit icon + text label.
 * - Pending (red/amber): only before team accepts/assigns the order.
 * - In Progress (orange): once team accepts/assigns the order.
 * - Completed (green): once completed.
 */
export const StatusLabel: React.FC<StatusLabelProps> = ({
  status,
  adminHandler,
  tracker,
  badge = false,
}) => {
  const {t} = useLocalization();

  if (badge || adminHandler !== undefined || tracker !== undefined) {
    const bucket = getChildDisplayStatus({
      status,
      adminHandler: adminHandler ?? 'unassigned',
      tracker: tracker ?? {
        documentsUploaded: true,
        detailsCompleted: true,
        paymentCompleted: true,
        teamProcessing: status === 'Processing' || status === 'Completed',
        finalOutputReady: status === 'Completed',
      },
    });

    if (bucket === 'completed') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#E8F8EF] px-2.5 py-1 text-[11.5px] font-semibold text-[#15803D] ring-1 ring-inset ring-emerald-200/80 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t.status.completed}</span>
        </span>
      );
    }
    if (bucket === 'in_progress') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-orange-50 px-2.5 py-1 text-[11.5px] font-semibold text-orange-700 ring-1 ring-inset ring-orange-200/80 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t.orders.inProgressBadge}</span>
        </span>
      );
    }
    if (bucket === 'cancelled') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-[11.5px] font-semibold text-slate-600 ring-1 ring-inset ring-slate-200 whitespace-nowrap">
          <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t.status.cancelled}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2.5 py-1 text-[11.5px] font-semibold text-red-700 ring-1 ring-inset ring-red-200/80 whitespace-nowrap">
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{t.status.pending}</span>
      </span>
    );
  }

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
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Need Information':
    case 'Processing':
    case 'External Processing':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-700 whitespace-nowrap">
          {status === 'Need Information' ? (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{label}</span>
        </span>
      );
    case 'Pending':
    case 'Payment Pending':
    case 'Submitted':
    case 'Under Review':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Rejected / Unable to Process':
    case 'Cancelled':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap">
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
