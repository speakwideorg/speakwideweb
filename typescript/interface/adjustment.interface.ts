import { BaseApiResponse } from './common.interface';

/** Session time adjustment (Item 8). Mirrors the backend contract. */
export type TAdjustmentStatus =
  | 'pending'
  | 'processing'
  | 'paid'
  | 'disputed'
  | 'rejected'
  | 'expired'
  // Item 8 Stage 1 (Flow B)
  | 'client_corrected'
  | 'disagreed'
  | 'escalated_to_admin'
  | 'closed';

export type TAdjustmentChargeMode =
  'off_session_pi' | 'payment_link' | 'admin_override' | 'enterprise_invoice' | null;

/** Item 8 Stage 1: the client's one correction of the end time. */
export interface IAdjustmentCorrection {
  endTime: string;
  reason: string;
  at: string | null;
  actualMinutes: number;
  extraMinutes: number;
  extraClientTotal: number | null;
  extraInterpreterNet: null;
}

/** Item 8 Stage 1: rules shown with Flow B extra time. */
export interface IFlowBRules {
  graceMinutes: number;
  reminderHours: number;
  closeWithoutChargeHours: number;
  onSiteMinimumMinutes: number;
  correctionsAllowed: number;
  automaticRefunds: boolean;
}

/** Item 8 Stage 1: what the client may do with a Flow B request. */
export interface IAdjustmentClientActions {
  canApprove: boolean;
  canCorrect: boolean;
  canEscalate: boolean;
}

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
  // Item 8 Stage 1 (Flow B): present only when flow === 'v2_flowb'. Amounts are
  // the EXTRA time only; the booked session is billed and paid as booked.
  flow?: 'v2_flowb';
  graceMinutes?: number;
  bookedBillableMinutes?: number;
  extraMinutes?: number;
  extraServicePrice?: number;
  extraPlatformFee?: number;
  extraClientTotal?: number;
  correctionUsed?: boolean;
  correction?: IAdjustmentCorrection | null;
  escalatedBy?: 'client' | 'interpreter' | 'system' | null;
  escalatedAt?: string | null;
  enterpriseInvoice?: { status: string; amount: number; approvedAt: string | null } | null;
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
  flowBEnabled?: boolean;
  rules?: IFlowBRules;
  isEnterprise?: boolean;
  actions?: IAdjustmentClientActions;
  clientRespondBy?: string | null;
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
  isEnterprise?: boolean;
  actions?: IAdjustmentClientActions;
  clientRespondBy?: string | null;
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
  | { result: 'admin_review'; adjustment: IAdjustment }
  | { result: 'invoiced'; adjustment: IAdjustment };

export interface IApproveAdjustmentRes extends BaseApiResponse {
  data: TApproveAdjustmentResult;
}

export interface IDisputeAdjustmentRes extends BaseApiResponse {
  data: { adjustment: IAdjustment; disputeId: string | null; result?: 'corrected' };
}

export interface ICorrectAdjustmentRes extends BaseApiResponse {
  data: { result: 'corrected'; adjustment: IAdjustment };
}

export interface IEscalateAdjustmentRes extends BaseApiResponse {
  data: { adjustment: IAdjustment };
}
