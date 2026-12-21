import { BaseApiResponse } from './common.interface';

/** Item 8 Stage 2 (Flow A): live in-call extension. Mirrors the backend view. */
export type TExtensionStatus =
  'idle' | 'requested' | 'declined' | 'active' | 'finalizing' | 'finalized' | 'closed';

export interface IExtensionView {
  enabled: boolean;
  eligible: boolean;
  offered: boolean;
  role: 'client' | 'interpreter' | null;
  status: TExtensionStatus;
  serverTime: string;
  bookedEndAt: string | null;
  promptAt: string | null;
  graceMinutes: number;
  closesAt: string | null;
  closeReason: string;
  warnings: { twoMinutesAt: string | null; oneMinuteAt: string | null };
  shouldEnd: boolean;
  showPrompt: boolean;
  requestedBy: 'client' | 'interpreter' | null;
  capabilities: { client: boolean; interpreter: boolean };
  presence: { client: boolean; interpreter: boolean };
  actions: {
    canAsk: boolean;
    canAccept: boolean;
    canDecline: boolean;
    canReconfirm: boolean;
    canEnd: boolean;
  };
  extension: {
    consentedAt: string | null;
    hardStopAt: string | null;
    reconfirmDueAt: string | null;
    reconfirmDeadlineAt: string | null;
    reconfirmRequired: boolean;
    endedAt: string | null;
    endReason: string | null;
  } | null;
  bothConnectedMinutes: number;
  chargeableMinutes: number | null;
  billing: { result: string | null; adjustmentId: string | null } | null;
  /** Client only: price per hour before the platform fee. */
  rate: { hourly: number; platformFeePercent: number; currency: string } | null;
  isEnterprise: boolean;
  nextHeartbeatSeconds: number;
  rules: {
    graceMinutes: number;
    hardLimitHours: number;
    reconfirmEveryMinutes: number;
    reconfirmWindowMinutes: number;
    reconnectGraceMinutes: number;
    nextBookingGapMinutes: number;
    automaticRefunds: boolean;
  };
}

export interface IExtensionRes extends BaseApiResponse {
  data: IExtensionView;
}

/** Error codes the extension API returns (body.code). */
export type TExtensionErrorCode =
  | 'CARD_REQUIRED'
  | 'NEXT_BOOKING'
  | 'NOT_CONNECTED'
  | 'NOT_AVAILABLE'
  | 'CLIENT_ONLY'
  | 'DISABLED'
  | 'NOT_ELIGIBLE'
  | 'ENDED'
  | 'CONFLICT'
  | 'FORBIDDEN';
