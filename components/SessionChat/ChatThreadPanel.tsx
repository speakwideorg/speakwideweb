import {
  getChatMessagesApi,
  markChatReadApi,
  sendChatMessageApi,
} from '@/api/functions/sessionChat.api';
import { ChatMessage as CallHistoryMessage } from '@/components/VonageVideoSession/Chat/ChatMessage';
import { queryKeys } from '@/config/constants';
import { TEmitResult } from '@/hooks/utils/useSessionChatSocket';
import { safeJsonParse } from '@/lib/functions/_helpers.lib';
import {
  IChatCallHistoryItem,
  IChatSocketMessageEvent,
  IChatSocketReadEvent,
  IChatSocketTypingEvent,
  ISendChatMessageData,
  ISessionChatMessage,
} from '@/typescript/interface/sessionChat.interface';
import { IChatMessage as IVonageChatMessage } from '@/typescript/interface/vonage.interface';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import DoneIcon from '@mui/icons-material/Done';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SendIcon from '@mui/icons-material/Send';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import Image from 'next/image';
import {
  Fragment,
  KeyboardEvent,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import toast from 'react-hot-toast';
import ChatReportDialog, { IChatReportTarget } from './ChatReportDialog';
import { updateThreadInCache } from './chatCache';
import {
  chatMaxLength,
  chatSafetyNote,
  formatDayLabel,
  formatMessageTime,
  formatSessionWhen,
  getApiErrorMessage,
  getApiErrorStatus,
  IPendingChatMessage,
  languagePair,
  makeClientMsgId,
  mergeChatMessages,
  otherPartyImage,
  readOnlyText,
  sendAckTimeoutMs,
} from './chat.utils';

const messagesPageSize = 30;
const typingThrottleMs = 2500;
const typingIdleMs = 3000;
const remoteTypingTimeoutMs = 5000;

type TListener<T> = (event: T) => void;

export interface IChatSocketBridge {
  connected: boolean;
  emitWithAck: <T>(event: string, payload: unknown, timeoutMs: number) => Promise<TEmitResult<T>>;
  emit: (event: string, payload: unknown) => void;
  subscribeMessages: (listener: TListener<IChatSocketMessageEvent>) => () => void;
  subscribeTyping: (listener: TListener<IChatSocketTypingEvent>) => () => void;
  subscribeRead: (listener: TListener<IChatSocketReadEvent>) => () => void;
}

interface IChatThreadPanelProps {
  sessionId: string;
  isOpen: boolean;
  isMobile?: boolean;
  onBack: () => void;
  myUserId: string;
  myName: string;
  socket: IChatSocketBridge;
}

/** Renders masked text, styling the server's "[hidden]" markers. Never uses innerHTML. */
const renderMaskedText = (text: string): ReactNode[] =>
  text.split('[hidden]').reduce<ReactNode[]>((nodes, part, index) => {
    if (index > 0) {
      nodes.push(
        <Box
          key={`hidden-${index}`}
          component='span'
          sx={{ fontStyle: 'italic', opacity: 0.75, px: '2px' }}
          title='Contact details are hidden automatically'
        >
          [hidden]
        </Box>
      );
    }
    if (part) nodes.push(<Fragment key={`text-${index}`}>{part}</Fragment>);
    return nodes;
  }, []);

/** Old in-call (Vonage) history: the stored message is usually a JSON payload string. */
const toVonageMessage = (item: IChatCallHistoryItem): IVonageChatMessage => {
  const payload = safeJsonParse<{
    username?: string;
    message?: string;
    type?: IVonageChatMessage['type'];
    timestamp?: string;
    fileData?: IVonageChatMessage['fileData'];
  }>(item.message);
  const isFile = payload?.type === 'file';
  const timestamp = payload?.timestamp || item.createdAt || new Date().toISOString();
  return {
    id: item._id,
    username: payload?.username || item.senderName || 'Unknown',
    message: isFile ? undefined : payload ? payload.message || '' : item.message,
    timestamp: new Date(timestamp),
    connectionId: 'history',
    type: payload?.type || 'user',
    fileData: isFile ? payload?.fileData : undefined,
  };
};

/** On desktop the panel is always visible; on small screens only when opened. */
const isOpenOrDesktop = (isOpen: boolean, isTabScreen: boolean) => !isTabScreen || isOpen;

/** Item 4: the open chat thread for one session. */
function ChatThreadPanel({
  sessionId,
  isOpen,
  isMobile,
  onBack,
  myUserId,
  myName,
  socket,
}: IChatThreadPanelProps) {
  const queryClient = useQueryClient();
  const isTabScreen = useMediaQuery('(max-width:899px)');
  const { connected, emitWithAck, emit, subscribeMessages, subscribeRead, subscribeTyping } =
    socket;

  const [messages, setMessages] = useState<ISessionChatMessage[]>([]);
  const [pending, setPending] = useState<IPendingChatMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [draft, setDraft] = useState('');
  const [warning, setWarning] = useState<string | null>(null);
  const [otherTyping, setOtherTyping] = useState(false);
  const [reportTarget, setReportTarget] = useState<IChatReportTarget | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const bodyRef = useRef<HTMLDivElement | null>(null);
  const stickToBottomRef = useRef(true);
  const prependScrollRef = useRef<number | null>(null);
  const typingSentAtRef = useRef(0);
  const typingIdleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remoteTypingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const readInFlightRef = useRef(false);
  const readAgainRef = useRef(false);

  const firstPage = useQuery({
    queryKey: queryKeys.chatMessages(sessionId),
    queryFn: () => getChatMessagesApi({ sessionId, limit: messagesPageSize }),
    enabled: Boolean(sessionId),
    retry: false,
    refetchOnWindowFocus: false,
  });

  const data = firstPage.data?.data;
  const chat = data?.chat;
  const session = data?.session;
  const callHistory = data?.callHistory || [];
  const featureEnabled = Boolean(chat?.featureEnabled);
  const isWritable = Boolean(chat?.featureEnabled && chat?.isChatWritable);

  // Reset everything local when switching threads.
  useEffect(() => {
    setMessages([]);
    setPending([]);
    setHasMore(false);
    setDraft('');
    setWarning(null);
    setOtherTyping(false);
    setReportTarget(null);
    stickToBottomRef.current = true;
  }, [sessionId]);

  // First page (and any refetch, e.g. after a reconnect) merges into what we have.
  useEffect(() => {
    if (!data) return;
    setMessages(prev =>
      mergeChatMessages(
        prev.filter(m => m.session_id === sessionId),
        data.messages || [],
        myUserId
      )
    );
    setHasMore(Boolean(data.hasMore));
  }, [data, sessionId, myUserId]);

  const markRead = useCallback(async () => {
    if (!sessionId || !featureEnabled) return;
    if (readInFlightRef.current) {
      readAgainRef.current = true;
      return;
    }
    readInFlightRef.current = true;
    try {
      const ack = await emitWithAck<{ updated: number }>(
        'session_read_receipt',
        { sessionId },
        5000
      );
      if (ack === 'no_ack' || !ack.ok) await markChatReadApi(sessionId);
      updateThreadInCache(queryClient, sessionId, thread => ({ ...thread, unreadCount: 0 }));
      queryClient.invalidateQueries({ queryKey: queryKeys.chatUnreadCount });
    } catch {
      // Not critical: the unread badge will catch up on the next list refresh.
    } finally {
      readInFlightRef.current = false;
      if (readAgainRef.current) {
        readAgainRef.current = false;
        markRead();
      }
    }
  }, [sessionId, featureEnabled, emitWithAck, queryClient]);

  // Mark read when the thread opens, and again whenever the tab becomes visible.
  useEffect(() => {
    if (!data || !isOpenOrDesktop(isOpen, isTabScreen)) return undefined;
    markRead();
    const onVisible = () => {
      if (document.visibilityState === 'visible') markRead();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [data, isOpen, isTabScreen, markRead]);

  // Live events for this thread.
  useEffect(() => {
    const offMessage = subscribeMessages(event => {
      if (event.sessionId !== sessionId) return;
      const incoming = event.message;
      setMessages(prev => mergeChatMessages(prev, [incoming], myUserId));
      if (incoming.client_msg_id) {
        setPending(prev => prev.filter(p => p.clientMsgId !== incoming.client_msg_id));
      }
      if (String(incoming.sender_id) !== String(myUserId)) {
        setOtherTyping(false);
        if (document.visibilityState === 'visible') markRead();
      }
    });
    const offRead = subscribeRead(event => {
      if (event.sessionId !== sessionId || String(event.readerId) === String(myUserId)) return;
      setMessages(prev => prev.map(m => (m.isMine && !m.seen ? { ...m, seen: true } : m)));
    });
    const offTyping = subscribeTyping(event => {
      if (event.sessionId !== sessionId || String(event.userId) === String(myUserId)) return;
      setOtherTyping(Boolean(event.isTyping));
      if (remoteTypingTimerRef.current) clearTimeout(remoteTypingTimerRef.current);
      if (event.isTyping) {
        remoteTypingTimerRef.current = setTimeout(
          () => setOtherTyping(false),
          remoteTypingTimeoutMs
        );
      }
    });
    return () => {
      offMessage();
      offRead();
      offTyping();
    };
  }, [sessionId, myUserId, subscribeMessages, subscribeRead, subscribeTyping, markRead]);

  // Stop "typing" timers when leaving the thread.
  useEffect(
    () => () => {
      if (typingIdleTimerRef.current) clearTimeout(typingIdleTimerRef.current);
      if (remoteTypingTimerRef.current) clearTimeout(remoteTypingTimerRef.current);
    },
    [sessionId]
  );

  // Scroll: keep the bottom in view for new messages; keep position when older ones are prepended.
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    if (prependScrollRef.current !== null) {
      body.scrollTop = body.scrollHeight - prependScrollRef.current;
      prependScrollRef.current = null;
      return;
    }
    if (stickToBottomRef.current) body.scrollTop = body.scrollHeight;
  }, [messages, pending, callHistory.length, otherTyping]);

  const handleScroll = () => {
    const body = bodyRef.current;
    if (!body) return;
    stickToBottomRef.current = body.scrollHeight - body.scrollTop - body.clientHeight < 80;
  };

  const loadOlder = async () => {
    const oldest = messages[0];
    if (!oldest || loadingOlder) return;
    setLoadingOlder(true);
    try {
      const res = await getChatMessagesApi({
        sessionId,
        before: oldest._id,
        limit: messagesPageSize,
      });
      if (bodyRef.current)
        prependScrollRef.current = bodyRef.current.scrollHeight - bodyRef.current.scrollTop;
      setMessages(prev => mergeChatMessages(prev, res.data?.messages || [], myUserId));
      setHasMore(Boolean(res.data?.hasMore));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not load older messages.'));
    } finally {
      setLoadingOlder(false);
    }
  };

  const stopTyping = () => {
    if (typingIdleTimerRef.current) clearTimeout(typingIdleTimerRef.current);
    if (typingSentAtRef.current) {
      emit('session_typing_status', { sessionId, isTyping: false });
      typingSentAtRef.current = 0;
    }
  };

  const handleDraftChange = (value: string) => {
    setDraft(value.slice(0, chatMaxLength));
    if (!isWritable || !connected) return;
    const now = Date.now();
    if (now - typingSentAtRef.current > typingThrottleMs) {
      emit('session_typing_status', { sessionId, isTyping: true });
      typingSentAtRef.current = now;
    }
    if (typingIdleTimerRef.current) clearTimeout(typingIdleTimerRef.current);
    typingIdleTimerRef.current = setTimeout(stopTyping, typingIdleMs);
  };

  const deliver = async (text: string, clientMsgId: string) => {
    setPending(prev => [
      ...prev.filter(p => p.clientMsgId !== clientMsgId),
      { clientMsgId, text, createdAt: new Date().toISOString(), status: 'sending' },
    ]);
    stickToBottomRef.current = true;

    let result: ISendChatMessageData | null = null;
    let errorStatus: number | undefined;
    let errorMessage = 'Message not sent. Please try again.';

    const ack = await emitWithAck<ISendChatMessageData>(
      'send_session_message',
      { sessionId, text, clientMsgId },
      sendAckTimeoutMs
    );
    if (ack !== 'no_ack') {
      if (ack.ok) result = ack.data;
      else {
        errorStatus = ack.status;
        errorMessage = ack.message || errorMessage;
      }
    } else {
      // Socket down or no ack in time: REST with the same clientMsgId never duplicates.
      try {
        const res = await sendChatMessageApi({ sessionId, text, clientMsgId });
        result = res.data;
      } catch (error) {
        errorStatus = getApiErrorStatus(error);
        errorMessage = getApiErrorMessage(error, errorMessage);
      }
    }

    if (result?.message) {
      const sent = result.message;
      setMessages(prev => mergeChatMessages(prev, [sent], myUserId));
      setPending(prev => prev.filter(p => p.clientMsgId !== clientMsgId));
      if (result.warningNotice) setWarning(result.warningNotice);
      const found = updateThreadInCache(queryClient, sessionId, thread => ({
        ...thread,
        lastMessage: {
          text: sent.text,
          sender_id: sent.sender_id,
          isMine: true,
          createdAt: sent.createdAt,
        },
      }));
      if (!found) queryClient.invalidateQueries({ queryKey: queryKeys.chatThreads });
      return;
    }

    setPending(prev =>
      prev.map(p =>
        p.clientMsgId === clientMsgId ? { ...p, status: 'failed', error: errorMessage } : p
      )
    );
    toast.error(errorMessage);
    if (errorStatus === 403) {
      // The thread may have just become read-only (24 h window closed, cancelled, backed out).
      firstPage.refetch();
      queryClient.invalidateQueries({ queryKey: queryKeys.chatThreads });
    }
  };

  const handleSend = () => {
    const text = draft.trim();
    if (!text || !isWritable) return;
    if (text.length > chatMaxLength) {
      toast.error(`Messages can be at most ${chatMaxLength} characters.`);
      return;
    }
    setDraft('');
    stopTyping();
    deliver(text, makeClientMsgId());
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend();
    }
  };

  const groupedMessages = useMemo(() => {
    const groups: { day: string; items: ISessionChatMessage[] }[] = [];
    messages.forEach(message => {
      const day = formatDayLabel(message.createdAt);
      const last = groups[groups.length - 1];
      if (last && last.day === day) last.items.push(message);
      else groups.push({ day, items: [message] });
    });
    return groups;
  }, [messages]);

  const errorStatus = getApiErrorStatus(firstPage.error);
  const otherParty = session?.otherParty;
  const lockAt = chat?.chatLockAt ? dayjs(chat.chatLockAt) : null;
  const showLockHint =
    isWritable && session?.session_status === 'completed' && lockAt && lockAt.isAfter(dayjs());

  const bodyClass = `msg-main-body ${
    featureEnabled ? (isWritable ? 'with-composer' : 'read-only-body') : ''
  }`;

  return (
    <Box className={`middle-box ${isTabScreen && isOpen ? 'open' : ''}`}>
      <Box className='middle-inner-box'>
        <Box className='header-box-bordered'>
          <Stack
            className='header-box-inner'
            direction='row'
            alignItems='center'
            justifyContent='space-between'
            spacing={1}
          >
            <Stack direction='row' alignItems='center' spacing='10px' sx={{ minWidth: 0 }}>
              {isMobile && (
                <IconButton
                  disableRipple
                  onClick={onBack}
                  aria-label='Back to chats'
                  className='back-btn'
                >
                  <ArrowBackIosIcon />
                </IconButton>
              )}
              {otherParty && (
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  <Image
                    src={otherPartyImage(otherParty)}
                    width={40}
                    height={40}
                    alt={otherParty.full_name || 'participant'}
                    style={{ objectFit: 'cover' }}
                  />
                </Box>
              )}
              <Box sx={{ minWidth: 0 }}>
                <Typography className='name-head' noWrap title={otherParty?.full_name}>
                  {otherParty?.full_name || (firstPage.isLoading ? 'Loading…' : 'Chat')}
                </Typography>
                {session && (
                  <Typography variant='caption' color='textSecondary' noWrap component='p'>
                    {otherTyping
                      ? 'typing…'
                      : `${session.session_ref_number} · ${formatSessionWhen(session.start_date_time)} · ${languagePair(
                          session.language_one,
                          session.language_two
                        )}${session.format ? ` · ${session.format}` : ''}`}
                  </Typography>
                )}
              </Box>
            </Stack>
            {session && (
              <Stack direction='row' alignItems='center' spacing={0.5} sx={{ flexShrink: 0 }}>
                {featureEnabled && (
                  <Chip
                    size='small'
                    variant='outlined'
                    color={isWritable ? 'success' : 'default'}
                    label={isWritable ? 'Open' : 'Read-only'}
                  />
                )}
                {featureEnabled && (
                  <>
                    <IconButton
                      aria-label='Chat options'
                      onClick={e => setMenuAnchor(e.currentTarget)}
                      size='small'
                    >
                      <MoreVertIcon />
                    </IconButton>
                    <Menu
                      anchorEl={menuAnchor}
                      open={Boolean(menuAnchor)}
                      onClose={() => setMenuAnchor(null)}
                    >
                      <MenuItem
                        onClick={() => {
                          setMenuAnchor(null);
                          setReportTarget({ sessionId });
                        }}
                      >
                        <FlagOutlinedIcon fontSize='small' sx={{ mr: 1 }} />
                        Report conversation
                      </MenuItem>
                    </Menu>
                  </>
                )}
              </Stack>
            )}
          </Stack>
        </Box>

        <Box className={bodyClass} ref={bodyRef} onScroll={handleScroll}>
          {firstPage.isLoading ? (
            <Stack alignItems='center' sx={{ py: 4 }}>
              <CircularProgress />
            </Stack>
          ) : firstPage.isError ? (
            <Stack alignItems='center' sx={{ py: 4, px: 2 }}>
              <Typography color='textSecondary' textAlign='center'>
                {errorStatus === 403 || errorStatus === 404
                  ? 'This chat is not available to you.'
                  : 'Could not load this chat.'}
              </Typography>
              {errorStatus !== 403 && errorStatus !== 404 && (
                <Button sx={{ mt: 1 }} onClick={() => firstPage.refetch()}>
                  Try again
                </Button>
              )}
            </Stack>
          ) : (
            <Stack spacing='12px'>
              {hasMore && (
                <Stack alignItems='center'>
                  <Button size='small' onClick={loadOlder} disabled={loadingOlder}>
                    {loadingOlder ? <CircularProgress size={16} /> : 'Load older messages'}
                  </Button>
                </Stack>
              )}

              {callHistory.length > 0 && (
                <Box>
                  <Divider sx={{ mb: 1 }}>
                    <Chip label='In-call chat' size='small' className='day-indicator-chip' />
                  </Divider>
                  {callHistory.map(item => (
                    <CallHistoryMessage
                      key={item._id}
                      message={toVonageMessage(item)}
                      username={myName}
                    />
                  ))}
                  {(messages.length > 0 || pending.length > 0) && <Divider sx={{ mt: 1 }} />}
                </Box>
              )}

              {!messages.length && !pending.length && !callHistory.length && (
                <Typography variant='body2' color='textSecondary' textAlign='center' sx={{ py: 3 }}>
                  {isWritable
                    ? `Say hello to ${otherParty?.full_name?.split(' ')[0] || 'them'}. Messages stay in Speakwide.`
                    : 'No messages in this chat.'}
                </Typography>
              )}

              {groupedMessages.map(group => (
                <Stack spacing='10px' key={group.day}>
                  <Box className='day-indicator-box'>
                    <Chip label={group.day} className='day-indicator-chip' />
                  </Box>
                  {group.items.map(message => (
                    <Stack
                      key={message._id}
                      direction='row'
                      className={`msg-stack ${message.isMine ? 'sender' : ''}`}
                      justifyContent={message.isMine ? 'flex-end' : 'flex-start'}
                    >
                      <Box className='message-box' sx={{ maxWidth: '100% !important' }}>
                        <Box className='inner-box'>
                          <Typography
                            className='msg-text'
                            component='p'
                            sx={{
                              whiteSpace: 'pre-wrap',
                              wordBreak: 'break-word',
                              fontSize: '14px !important',
                            }}
                          >
                            {renderMaskedText(message.text)}
                          </Typography>
                        </Box>
                        <Stack
                          direction='row'
                          alignItems='center'
                          spacing={0.5}
                          justifyContent={message.isMine ? 'flex-end' : 'flex-start'}
                          sx={{ mt: 0.25 }}
                        >
                          <Typography className='time'>
                            {formatMessageTime(message.createdAt)}
                          </Typography>
                          {message.isMine &&
                            (message.seen ? (
                              <Tooltip title='Read'>
                                <DoneAllIcon sx={{ fontSize: 14 }} color='primary' />
                              </Tooltip>
                            ) : (
                              <Tooltip title='Sent'>
                                <DoneIcon sx={{ fontSize: 14 }} color='disabled' />
                              </Tooltip>
                            ))}
                          {!message.isMine && featureEnabled && (
                            <Tooltip title='Report message'>
                              <IconButton
                                size='small'
                                aria-label='Report message'
                                sx={{ p: 0.25 }}
                                onClick={() =>
                                  setReportTarget({
                                    sessionId,
                                    messageId: message._id,
                                    messageText: message.text,
                                  })
                                }
                              >
                                <FlagOutlinedIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      </Box>
                    </Stack>
                  ))}
                </Stack>
              ))}

              {pending.map(item => (
                <Stack
                  key={item.clientMsgId}
                  direction='row'
                  className='msg-stack sender'
                  justifyContent='flex-end'
                >
                  <Box
                    className='message-box'
                    sx={{
                      maxWidth: '100% !important',
                      opacity: item.status === 'sending' ? 0.6 : 1,
                    }}
                  >
                    <Box className='inner-box'>
                      <Typography
                        className='msg-text'
                        component='p'
                        sx={{
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                          fontSize: '14px !important',
                        }}
                      >
                        {item.text}
                      </Typography>
                    </Box>
                    <Stack
                      direction='row'
                      alignItems='center'
                      spacing={1}
                      justifyContent='flex-end'
                      sx={{ mt: 0.25 }}
                    >
                      {item.status === 'sending' ? (
                        <Typography className='time'>Sending…</Typography>
                      ) : (
                        <>
                          <Typography className='time' color='error'>
                            Not sent
                          </Typography>
                          {isWritable && (
                            <Button
                              size='small'
                              sx={{ minWidth: 0, p: 0 }}
                              onClick={() => deliver(item.text, item.clientMsgId)}
                            >
                              Retry
                            </Button>
                          )}
                          <Button
                            size='small'
                            color='inherit'
                            sx={{ minWidth: 0, p: 0 }}
                            onClick={() =>
                              setPending(prev =>
                                prev.filter(p => p.clientMsgId !== item.clientMsgId)
                              )
                            }
                          >
                            Discard
                          </Button>
                        </>
                      )}
                    </Stack>
                  </Box>
                </Stack>
              ))}
            </Stack>
          )}
        </Box>

        {session && featureEnabled && (
          <Box sx={{ pt: 1 }}>
            {warning && (
              <Alert severity='warning' onClose={() => setWarning(null)} sx={{ mb: 1 }}>
                {warning}
              </Alert>
            )}
            {isWritable ? (
              <Stack direction='row' spacing={1} alignItems='flex-end'>
                <TextField
                  fullWidth
                  multiline
                  maxRows={4}
                  size='small'
                  placeholder='Type a message…'
                  value={draft}
                  onChange={e => handleDraftChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  inputProps={{ maxLength: chatMaxLength, 'aria-label': 'Message' }}
                  sx={{ bgcolor: 'common.white', borderRadius: 1 }}
                  helperText={
                    draft.length > chatMaxLength - 200
                      ? `${draft.length}/${chatMaxLength}`
                      : undefined
                  }
                />
                <IconButton
                  color='primary'
                  aria-label='Send message'
                  onClick={handleSend}
                  disabled={!draft.trim()}
                  sx={{ mb: '2px' }}
                >
                  <SendIcon />
                </IconButton>
              </Stack>
            ) : (
              <Alert severity='info' icon={<LockOutlinedIcon fontSize='inherit' />}>
                {readOnlyText(chat)}
              </Alert>
            )}
            <Stack direction='row' spacing={0.5} alignItems='center' sx={{ mt: 0.5 }}>
              <LockOutlinedIcon sx={{ fontSize: 12, color: 'text.secondary' }} />
              <Typography variant='caption' color='textSecondary'>
                {chatSafetyNote}
                {showLockHint && lockAt
                  ? ` Chat stays open until ${lockAt.format('MMM D, h:mm A')}.`
                  : ''}
              </Typography>
            </Stack>
          </Box>
        )}
      </Box>

      <ChatReportDialog target={reportTarget} onClose={() => setReportTarget(null)} />
    </Box>
  );
}

export default ChatThreadPanel;
