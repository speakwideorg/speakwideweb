import { queryKeys } from '@/config/constants';
import { useInterpreterData, useUserData } from '@/hooks/react-query/useVisitor';
import { useSessionChatSocket } from '@/hooks/utils/useSessionChatSocket';
import assest from '@/json/assest';
import { ChatHistoryMainStyled } from '@/styles/StyledComponents/ChatHistoryMainStyled';
import {
  IChatSocketMessageEvent,
  IChatSocketReadEvent,
  IChatSocketTypingEvent,
  IChatThread,
} from '@/typescript/interface/sessionChat.interface';
import { Box, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ChatThreadList from './ChatThreadList';
import ChatThreadPanel, { IChatSocketBridge } from './ChatThreadPanel';
import { updateThreadInCache, useChatThreads } from './chatCache';
import { TChatRole } from './chat.utils';

type TListener<T> = (event: T) => void;

const activity = (thread: IChatThread) =>
  new Date(thread.lastMessage?.createdAt || thread.start_date_time || 0).getTime();

/** Small pub/sub so the open thread receives socket events from the page-level connection. */
const useListenerSet = <T,>() => {
  const listeners = useRef(new Set<TListener<T>>());
  const subscribe = useCallback((listener: TListener<T>) => {
    listeners.current.add(listener);
    return () => {
      listeners.current.delete(listener);
    };
  }, []);
  const publish = useCallback((event: T) => {
    listeners.current.forEach(listener => listener(event));
  }, []);
  return { subscribe, publish };
};

/**
 * Item 4: session chat page for clients (/user/dashboard/chat-history) and
 * interpreters (/interpreter/dashboard/chat-history). `?session=<id>` opens one thread.
 */
function SessionChatPage({ role }: { role: TChatRole }) {
  const router = useRouter();
  const theme = useTheme();
  const queryClient = useQueryClient();
  const isMd = useMediaQuery(theme.breakpoints.down('md'));
  const isSmallScreen = useMediaQuery('(max-width:899px)');
  const isLandscape = useMediaQuery('(orientation: landscape)');

  const { userData } = useUserData();
  const { interpreterData } = useInterpreterData();
  const me = role === 'interpreter' ? interpreterData : userData;
  const myUserId = me?._id ? String(me._id) : '';
  const myName = me?.full_name || '';

  const threadsQuery = useChatThreads();
  const featureEnabled = Boolean(threadsQuery.data?.pages?.[0]?.featureEnabled);
  const threads = useMemo(() => {
    const seen = new Set<string>();
    const all: IChatThread[] = [];
    (threadsQuery.data?.pages || []).forEach(page =>
      (page.data || []).forEach(thread => {
        if (thread?.sessionId && !seen.has(thread.sessionId)) {
          seen.add(thread.sessionId);
          all.push(thread);
        }
      })
    );
    return all.sort((a, b) => activity(b) - activity(a));
  }, [threadsQuery.data]);

  const querySession = typeof router.query.session === 'string' ? router.query.session : '';
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const selectedRef = useRef('');
  selectedRef.current = selectedSessionId;

  // Deep link wins; otherwise open the most recent thread on desktop only.
  useEffect(() => {
    if (!router.isReady) return;
    const firstSessionId = threads[0]?.sessionId;
    if (querySession) {
      setSelectedSessionId(querySession);
    } else if (!isMd && firstSessionId) {
      setSelectedSessionId(prev => prev || firstSessionId);
    }
  }, [router.isReady, querySession, isMd, threads]);

  const replaceSessionQuery = (sessionId: string) => {
    const { session: _ignored, ...rest } = router.query;
    router.replace(
      { pathname: router.pathname, query: sessionId ? { ...rest, session: sessionId } : rest },
      undefined,
      { shallow: true }
    );
  };

  const handleSelect = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    if (sessionId !== querySession) replaceSessionQuery(sessionId);
  };

  const handleBack = () => {
    setSelectedSessionId('');
    replaceSessionQuery('');
  };

  const messageBus = useListenerSet<IChatSocketMessageEvent>();
  const typingBus = useListenerSet<IChatSocketTypingEvent>();
  const readBus = useListenerSet<IChatSocketReadEvent>();

  const handlers = useMemo(
    () => ({
      onMessage: (event: IChatSocketMessageEvent) => {
        const fromOther = String(event.message.sender_id) !== String(myUserId);
        const isVisibleThread =
          event.sessionId === selectedRef.current && document.visibilityState === 'visible';
        const found = updateThreadInCache(queryClient, event.sessionId, thread => ({
          ...thread,
          lastMessage: {
            text: event.message.text,
            sender_id: event.message.sender_id,
            isMine: !fromOther,
            createdAt: event.message.createdAt,
          },
          unreadCount:
            fromOther && !isVisibleThread
              ? (Number(thread.unreadCount) || 0) + 1
              : thread.unreadCount,
        }));
        if (!found) queryClient.invalidateQueries({ queryKey: queryKeys.chatThreads });
        if (fromOther) queryClient.invalidateQueries({ queryKey: queryKeys.chatUnreadCount });
        messageBus.publish(event);
      },
      onTyping: (event: IChatSocketTypingEvent) => typingBus.publish(event),
      onRead: (event: IChatSocketReadEvent) => readBus.publish(event),
      onReconnect: () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.chatThreads });
        queryClient.invalidateQueries({ queryKey: queryKeys.chatUnreadCount });
        if (selectedRef.current) {
          queryClient.invalidateQueries({ queryKey: queryKeys.chatMessages(selectedRef.current) });
        }
      },
    }),
    [myUserId, queryClient, messageBus, typingBus, readBus]
  );

  const { connected, emitWithAck, emit } = useSessionChatSocket(
    Boolean(myUserId) && featureEnabled,
    handlers
  );

  const socketBridge: IChatSocketBridge = useMemo(
    () => ({
      connected,
      emitWithAck,
      emit,
      subscribeMessages: messageBus.subscribe,
      subscribeTyping: typingBus.subscribe,
      subscribeRead: readBus.subscribe,
    }),
    [connected, emitWithAck, emit, messageBus, typingBus, readBus]
  );

  if (isLandscape && isSmallScreen) {
    return (
      <ChatHistoryMainStyled>
        <Stack direction='row' alignItems='center' justifyContent='center'>
          <Box
            position='fixed'
            top={0}
            left={0}
            right={0}
            zIndex='999'
            width='100%'
            height='100%'
            bgcolor={theme.palette.common.black}
          >
            <Image
              src={assest.rotatePhone}
              alt='rotate-phone-gif'
              width={500}
              height={900}
              priority
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </Box>
        </Stack>
      </ChatHistoryMainStyled>
    );
  }

  return (
    <ChatHistoryMainStyled>
      <Box className='bordered-box'>
        <Box className='inner-main-box'>
          <Box className='chat-main-box'>
            <ChatThreadList
              threads={threads}
              isLoading={threadsQuery.isLoading}
              isError={threadsQuery.isError}
              hasNextPage={Boolean(threadsQuery.hasNextPage)}
              fetchNextPage={() => threadsQuery.fetchNextPage()}
              selectedSessionId={selectedSessionId}
              onSelect={handleSelect}
              featureEnabled={featureEnabled}
            />

            {selectedSessionId && myUserId ? (
              <ChatThreadPanel
                key={selectedSessionId}
                sessionId={selectedSessionId}
                isOpen={Boolean(selectedSessionId)}
                isMobile={isMd}
                onBack={handleBack}
                myUserId={myUserId}
                myName={myName}
                socket={socketBridge}
              />
            ) : (
              !isSmallScreen && (
                <Box className='middle-box'>
                  <Box className='middle-inner-box'>
                    <Stack alignItems='center' justifyContent='center' sx={{ py: 10, px: 2 }}>
                      <Typography color='textSecondary' textAlign='center'>
                        {threadsQuery.isLoading
                          ? 'Loading chats…'
                          : threads.length
                            ? 'Select a chat to view the conversation.'
                            : 'Your session chats will appear here.'}
                      </Typography>
                    </Stack>
                  </Box>
                </Box>
              )
            )}
          </Box>
        </Box>
      </Box>
    </ChatHistoryMainStyled>
  );
}

export default SessionChatPage;
