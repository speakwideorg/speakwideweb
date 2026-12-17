import { mediaUrl } from '@/api/endpoints';
import assest from '@/json/assest';
import {
  IChatOtherParty,
  IChatState,
  ISessionChatMessage,
} from '@/typescript/interface/sessionChat.interface';
import { AxiosError } from 'axios';
import dayjs from 'dayjs';

export type TChatRole = 'user' | 'interpreter';

export const chatMaxLength = 2000;
export const reportMinLength = 5;
export const reportMaxLength = 1000;
export const sendAckTimeoutMs = 8000;

export const chatSafetyNote = 'Contact details are hidden automatically.';
export const chatWarningFallback =
  "For your safety, contact details can't be shared in chat. All communication stays in Speakwide.";

/** Chat page path for a role, optionally deep-linked to one session's thread. */
export const chatPagePath = (role: TChatRole, sessionId?: string) => {
  const base =
    role === 'interpreter'
      ? '/interpreter/dashboard/chat-history/'
      : '/user/dashboard/chat-history/';
  return sessionId ? `${base}?session=${encodeURIComponent(sessionId)}` : base;
};

export const otherPartyImage = (party?: IChatOtherParty | null) => {
  if (!party?.profile_image) return assest.dashboardHeaderAvatarImage;
  const folder = party.role === 'interpreter' ? 'interpreter_profile_pic' : 'user_profile_pic';
  return mediaUrl(`${folder}/${party.profile_image}`);
};

export const makeClientMsgId = () =>
  `web-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const getApiErrorStatus = (error: unknown): number | undefined =>
  (error as AxiosError)?.response?.status;

export const getApiErrorMessage = (error: unknown, fallback: string) => {
  const data = (error as AxiosError<{ message?: string }>)?.response?.data;
  return (data && typeof data.message === 'string' && data.message) || fallback;
};

export const readOnlyText = (state?: Pick<IChatState, 'readOnlyReason'> | null) => {
  switch (state?.readOnlyReason) {
    case 'window_closed':
      return 'This chat closed 24 hours after the session ended.';
    case 'cancelled':
      return 'This session was cancelled.';
    case 'not_assigned':
      return 'Chat opens once an interpreter accepts the session.';
    case 'feature_disabled':
      return 'Messaging is not available right now.';
    default:
      return 'This chat is read-only.';
  }
};

/** Local, not-yet-confirmed bubble shown while a message is being sent. */
export interface IPendingChatMessage {
  clientMsgId: string;
  text: string;
  createdAt: string;
  status: 'sending' | 'failed';
  error?: string;
}

const byTime = (a: ISessionChatMessage, b: ISessionChatMessage) => {
  const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  if (diff !== 0) return diff;
  return a._id < b._id ? -1 : a._id > b._id ? 1 : 0;
};

/**
 * Merges messages from any source (first page, older pages, socket, send acks),
 * de-duplicated by _id, oldest → newest. `isMine` is recomputed from the viewer
 * because the server sends one socket payload to both parties.
 */
export const mergeChatMessages = (
  existing: ISessionChatMessage[],
  incoming: ISessionChatMessage[],
  myUserId?: string | null
) => {
  const map = new Map<string, ISessionChatMessage>();
  [...existing, ...incoming].forEach(message => {
    if (!message?._id) return;
    const previous = map.get(message._id);
    const normalised = {
      ...message,
      isMine: myUserId ? String(message.sender_id) === String(myUserId) : Boolean(message.isMine),
      // A read receipt can arrive before a refetch: never flip "seen" back to false.
      seen: Boolean(message.seen || previous?.seen),
    };
    map.set(message._id, normalised);
  });
  return Array.from(map.values()).sort(byTime);
};

export const formatMessageTime = (iso: string) => dayjs(iso).format('h:mm A');

export const formatDayLabel = (iso: string) => {
  const day = dayjs(iso);
  if (day.isSame(dayjs(), 'day')) return 'Today';
  if (day.isSame(dayjs().subtract(1, 'day'), 'day')) return 'Yesterday';
  return day.format('ddd, MMM D, YYYY');
};

export const formatSessionWhen = (startIso?: string) =>
  startIso ? dayjs(startIso).format('MMM D, YYYY · h:mm A') : '';

export const languagePair = (one?: string, two?: string) =>
  [one, two].filter(Boolean).join(' ↔ ') || 'No language specified';
