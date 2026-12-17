import { getChatMessagesApi } from '@/api/functions/sessionChat.api';
import { queryKeys } from '@/config/constants';
import { useQuery } from '@tanstack/react-query';

/**
 * Item 4: whether a session's chat can be opened / written to, for the
 * "Message …" call-to-action buttons. Any error (feature not deployed, not a
 * participant, session gone) simply means "no chat" and hides the button.
 */
export const useSessionChatState = (sessionId?: string | null, enabled = true) => {
  const query = useQuery({
    queryKey: queryKeys.chatState(sessionId as string),
    queryFn: () => getChatMessagesApi({ sessionId: sessionId as string, limit: 1 }),
    enabled: Boolean(sessionId) && enabled,
    retry: false,
    staleTime: 60 * 1000,
  });

  const chat = query.data?.data?.chat;
  return {
    isLoading: query.isLoading,
    featureEnabled: Boolean(chat?.featureEnabled),
    isChatAvailable: Boolean(chat?.featureEnabled && chat?.isChatAvailable),
    isChatWritable: Boolean(chat?.featureEnabled && chat?.isChatWritable),
  };
};
