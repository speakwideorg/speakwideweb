import { BaseApiResponse } from './common.interface';

/** Item 4: pre-session and 24 h post-session chat between a client and their interpreter. */

export type TChatReadOnlyReason =
  null | 'feature_disabled' | 'window_closed' | 'cancelled' | 'not_assigned';

export interface IChatState {
  featureEnabled: boolean;
  /** The thread can be opened (read). */
  isChatAvailable: boolean;
  /** A message can be sent now. */
  isChatWritable: boolean;
  /** ISO: end_date_time + 24h; null until the session has an end time. */
  chatLockAt: string | null;
  readOnlyReason: TChatReadOnlyReason;
}

export interface ISessionChatMessage {
  _id: string;
  session_id: string;
  sender_id: string;
  /** Computed per recipient by the server; recompute with the current user id for socket payloads. */
  isMine: boolean;
  /** Already masked by the server; may contain "[hidden]". */
  text: string;
  has_hidden_content: boolean;
  createdAt: string;
  /** For my messages: the other party has read it. */
  seen: boolean;
  client_msg_id: string | null;
}

/** Old in-call (Vonage) chat, read-only and masked. `message` may be a JSON payload string. */
export interface IChatCallHistoryItem {
  _id: string;
  senderName: string;
  message: string;
  createdAt: string;
}

export interface IChatOtherParty {
  _id: string;
  full_name: string;
  profile_image: string;
  role: 'client' | 'interpreter';
}

export interface IChatLastMessage {
  text: string;
  sender_id: string;
  isMine: boolean;
  createdAt: string;
}

export interface IChatThread extends IChatState {
  sessionId: string;
  session_ref_number: string;
  session_status: 'schedule' | 'ongoing' | 'completed';
  isCancelled: boolean;
  start_date_time: string;
  end_date_time: string;
  format: string;
  isOnSite: boolean;
  language_one: string;
  language_two: string;
  otherParty: IChatOtherParty;
  lastMessage: IChatLastMessage | null;
  unreadCount: number;
  hasCallHistory: boolean;
  vonage_session_id: string;
}

export interface IChatThreadsRes extends BaseApiResponse {
  data: IChatThread[];
  total: number;
  page: number;
  pages: number;
  limit: number;
  totalUnread: number;
  featureEnabled: boolean;
}

export interface IChatMessagesRes extends BaseApiResponse {
  data: {
    session: IChatThread;
    chat: IChatState;
    messages: ISessionChatMessage[];
    hasMore: boolean;
    callHistory: IChatCallHistoryItem[];
  };
}

export interface ISendChatMessageData {
  message: ISessionChatMessage;
  warningNotice: string | null;
}

export interface ISendChatMessageRes extends BaseApiResponse {
  data: ISendChatMessageData;
}

export interface IChatReadRes extends BaseApiResponse {
  data: { updated: number };
}

export interface IChatUnreadCountRes extends BaseApiResponse {
  data: { total: number };
}

export interface IChatReportRes extends BaseApiResponse {
  data: { reportId: string };
}

/** Socket ack shape for every client → server chat event. */
export type TChatSocketAck<T> =
  { ok: true; data: T } | { ok: false; status?: number; message?: string };

export interface IChatSocketMessageEvent {
  sessionId: string;
  message: ISessionChatMessage;
}

export interface IChatSocketTypingEvent {
  sessionId: string;
  userId: string;
  isTyping: boolean;
}

export interface IChatSocketReadEvent {
  sessionId: string;
  readerId: string;
  readAt: string;
}
