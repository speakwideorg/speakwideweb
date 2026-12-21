import {
  IAdjustment,
  IAdjustmentClientActions,
  TAdjustmentStatus,
} from '@/typescript/interface/adjustment.interface';
import dayjs from 'dayjs';

export const formatMoney = (value?: number | null) => `$${(Number(value) || 0).toFixed(2)}`;

/** 150 -> "2h 30m", 45 -> "45m", 120 -> "2h". */
export const formatMinutes = (minutes?: number | null) => {
  const total = Math.max(0, Math.round(Number(minutes) || 0));
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  if (hours === 0) return `${mins}m`;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
};

/** Local-time display, e.g. "Thu, Dec 10, 2:00 PM". */
export const formatLocalDateTime = (iso?: string | null) =>
  iso ? dayjs(iso).format('ddd, MMM D, h:mm A') : '—';

/** Item 8 Stage 1: extra time after the booked end (Flow B). */
export const isFlowB = (adjustment?: IAdjustment | null) => adjustment?.flow === 'v2_flowb';

export const defaultGraceMinutes = 5;

export const adjustmentSummaryText = (adjustment: IAdjustment) =>
  isFlowB(adjustment)
    ? `Your interpreter reported this session ran ${formatMinutes(
        adjustment.actualMinutes
      )} (booked ${formatMinutes(adjustment.bookedDurationMinutes)}). Extra time after the ${
        adjustment.graceMinutes || defaultGraceMinutes
      }-minute grace period: ${formatMinutes(adjustment.extraMinutes)}, ${formatMoney(
        adjustment.balanceDue
      )}.`
    : `Your interpreter reported this session ran ${formatMinutes(
        adjustment.actualMinutes
      )} instead of ${formatMinutes(adjustment.bookedDurationMinutes)}. Additional balance: ${formatMoney(
        adjustment.balanceDue
      )}.`;

export const adjustmentStatusLabel: Record<TAdjustmentStatus, string> = {
  pending: 'Awaiting your approval',
  processing: 'Payment processing',
  paid: 'Paid',
  disputed: 'Disputed — under review',
  rejected: 'Rejected by SpeakWide',
  expired: 'Escalated to SpeakWide support',
  client_corrected: 'Corrected time sent to the interpreter',
  disagreed: 'Interpreter did not accept your correction',
  escalated_to_admin: 'SpeakWide is deciding',
  closed: 'Closed — no extra charge',
};

/** Flow B wording where it differs from the original adjustment flow. */
export const flowBStatusLabel: Partial<Record<TAdjustmentStatus, string>> = {
  expired: 'Closed without a charge (no answer within 72 hours)',
  rejected: 'Closed by SpeakWide — no extra charge',
};

export const statusLabelFor = (adjustment: IAdjustment) =>
  (isFlowB(adjustment) ? flowBStatusLabel[adjustment.status] : undefined) ??
  adjustmentStatusLabel[adjustment.status] ??
  adjustment.status;

/** Flow B: actions as the backend computed them, else derived the same way. */
export const clientActionsFor = (
  adjustment?: IAdjustment | null,
  actions?: IAdjustmentClientActions | null
): IAdjustmentClientActions => {
  if (actions) return actions;
  const waiting = Boolean(
    adjustment &&
    !adjustment.requiresAdminReview &&
    (adjustment.status === 'pending' ||
      (adjustment.status === 'processing' && adjustment.chargeMode === 'payment_link'))
  );
  return {
    canApprove: waiting,
    canCorrect: waiting && !adjustment?.correctionUsed,
    canEscalate: adjustment?.status === 'disagreed',
  };
};

/** True when the client is the one who has to act on this adjustment. */
export const isClientActionable = (
  adjustment?: IAdjustment | null,
  actions?: IAdjustmentClientActions | null
) => {
  if (isFlowB(adjustment)) {
    const a = clientActionsFor(adjustment, actions);
    return a.canApprove || a.canCorrect || a.canEscalate;
  }
  return Boolean(adjustment && !adjustment.requiresAdminReview && adjustment.status === 'pending');
};

/** "2026-12-21T15:40" for a datetime-local input, in the browser's time zone. */
export const toDateTimeLocalValue = (iso?: string | null) =>
  iso ? dayjs(iso).format('YYYY-MM-DDTHH:mm') : '';

const imageExtension = /\.(png|jpe?g|gif|webp|heic|heif|bmp)(\?|#|$)/i;
export const isImageUrl = (url?: string | null) => Boolean(url && imageExtension.test(url));
