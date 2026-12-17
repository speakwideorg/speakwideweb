import axiosInstance from '@/api/axiosInstance';
import { endpoints } from '@/api/endpoints';
import {
  IChatMessagesRes,
  IChatReadRes,
  IChatReportRes,
  IChatThreadsRes,
  IChatUnreadCountRes,
  ISendChatMessageRes,
} from '@/typescript/interface/sessionChat.interface';

/*
 * Item 4: session chat. Every call suppresses the global error toast: read calls
 * simply hide the chat UI when the backend answers 403/404 (feature off, not a
 * participant), and write calls show their own, more specific messages.
 */
const quiet = { headers: { 'x-suppress-toast': 'true' } };

export const getChatThreadsApi = async ({
  page = 1,
  limit = 20,
}: {
  page?: number;
  limit?: number;
}) => {
  const res = await axiosInstance.get<IChatThreadsRes>(endpoints.sessionChat.threads, {
    ...quiet,
    params: { page, limit },
  });
  return res.data;
};

export const getChatMessagesApi = async ({
  sessionId,
  before,
  limit = 30,
}: {
  sessionId: string;
  before?: string;
  limit?: number;
}) => {
  const res = await axiosInstance.get<IChatMessagesRes>(endpoints.sessionChat.messages(sessionId), {
    ...quiet,
    params: { limit, ...(before ? { before } : {}) },
  });
  return res.data;
};

export const sendChatMessageApi = async ({
  sessionId,
  text,
  clientMsgId,
}: {
  sessionId: string;
  text: string;
  clientMsgId: string;
}) => {
  const res = await axiosInstance.post<ISendChatMessageRes>(
    endpoints.sessionChat.messages(sessionId),
    { text, clientMsgId },
    quiet
  );
  return res.data;
};

export const markChatReadApi = async (sessionId: string) => {
  const res = await axiosInstance.post<IChatReadRes>(
    endpoints.sessionChat.read(sessionId),
    {},
    quiet
  );
  return res.data;
};

export const getChatUnreadCountApi = async () => {
  const res = await axiosInstance.get<IChatUnreadCountRes>(
    endpoints.sessionChat.unreadCount,
    quiet
  );
  return res.data;
};

export const reportChatApi = async ({
  sessionId,
  messageId,
  reason,
}: {
  sessionId: string;
  messageId?: string;
  reason: string;
}) => {
  const res = await axiosInstance.post<IChatReportRes>(
    endpoints.sessionChat.report,
    { sessionId, reason, ...(messageId ? { messageId } : {}) },
    quiet
  );
  return res.data;
};
