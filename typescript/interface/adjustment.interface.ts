import { BaseApiResponse } from './common.interface';

/** Session time adjustment (Item 8). Mirrors the backend contract. */
export type TAdjustmentStatus =
  'pending' | 'processing' | 'paid' | 'disputed' | 'rejected' | 'expired';

export type TAdjustmentChargeMode = 'off_session_pi' | 'payment_link' | 'admin_override' | null;

export interface IAdjustment {
  _id: string;
  requestedAt: string;
  bookedStart: string;
  bookedEnd: string;
  bookedDurationMinutes: number;
  actualStart: string;
  actualEnd: string;
  actualMinutes: number;
  /** Actual minutes, floored at 120 for on-site sessions. */
  billableMinutes: number;
  reason: string;
  attachmentUrl: string | null;
  hourlyRateUsed: number;
  oldPrice: number;
  newPrice: number;
  newBeforePrice: number;
  newPlatformFee: number;
  oldInterpreterNet: number;
  newInterpreterNet: number;
  balanceDue: number;
  status: TAdjustmentStatus;
  requiresAdminReview: boolean;
  paymentLinkUrl: string | null;
  chargeMode: TAdjustmentChargeMode;
  disputeId: string | null;
  resolvedAt: string | null;
  adminNote: string;
}

export interface ISessionAdjustmentSummary {
  featureEnabled: boolean;
  session: {
    _id: string;
    session_ref_number: string;
    start_date_time: string;
    end_date_time: string;
    durationMinutes: number;
    price: number;
    isOnSite: boolean;
    isPaid: boolean;
    isCompleted: boolean;
    session_status: string;
  };
  payoutHold: boolean;
  adjustments: IAdjustment[];
  activeAdjustment: IAdjustment | null;
  canRequestAdjustment: boolean;
  requestWillGoToAdmin: boolean;
  adjustmentWindowEndsAt: string | null;
}

export interface ISessionAdjustmentRes extends BaseApiResponse {
  data: ISessionAdjustmentSummary;
}

export interface IPendingAdjustmentItem {
  session_id: string;
  session_ref_number: string;
  interpreter_name: string;
  start_date_time: string;
  isOnSite: boolean;
  adjustment: IAdjustment;
}

export interface IPendingAdjustmentsRes extends BaseApiResponse {
  data: IPendingAdjustmentItem[];
}

export type TApproveAdjustmentResult =
  | { result: 'paid'; adjustment: IAdjustment }
  | { result: 'processing'; adjustment: IAdjustment }
  | {
      result: 'payment_link';
      requiresPaymentLink: true;
      paymentUrl: string;
      adjustment: IAdjustment;
    }
  | { result: 'admin_review'; adjustment: IAdjustment };

export interface IApproveAdjustmentRes extends BaseApiResponse {
  data: TApproveAdjustmentResult;
}

export interface IDisputeAdjustmentRes extends BaseApiResponse {
  data: { adjustment: IAdjustment; disputeId: string };
}
