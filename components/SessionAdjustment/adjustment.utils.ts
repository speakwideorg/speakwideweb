import { IAdjustment, TAdjustmentStatus } from '@/typescript/interface/adjustment.interface';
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

export const adjustmentSummaryText = (adjustment: IAdjustment) =>
  `Your interpreter reported this session ran ${formatMinutes(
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
};

/** True when the client is the one who has to act on this adjustment. */
export const isClientActionable = (adjustment?: IAdjustment | null) =>
  Boolean(adjustment && !adjustment.requiresAdminReview && adjustment.status === 'pending');

const imageExtension = /\.(png|jpe?g|gif|webp|heic|heif|bmp)(\?|#|$)/i;
export const isImageUrl = (url?: string | null) => Boolean(url && imageExtension.test(url));
