// hooks/utils/useSessionChatSocket.ts
// Item 4: one socket connection for the session chat page (same base URL and
// auth token as the support/dispute sockets). The server only sends chat events
// to the two participants' own sockets, so no room join is needed.
import { baseUrl } from '@/api/endpoints';
import { storageKeys } from '@/config/constants';
import { getCookie } from '@/lib/functions/storage.lib';
import {
  IChatSocketMessageEvent,
  IChatSocketReadEvent,
  IChatSocketTypingEvent,
  TChatSocketAck,
} from '@/typescript/interface/sessionChat.interface';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Socket, io } from 'socket.io-client';

interface ISessionChatSocketHandlers {
  onMessage?: (event: IChatSocketMessageEvent) => void;
  onTyping?: (event: IChatSocketTypingEvent) => void;
  onRead?: (event: IChatSocketReadEvent) => void;
  /** Fired when the socket reconnects after a drop: refetch what may have been missed. */
  onReconnect?: () => void;
}

export type TEmitResult<T> = TChatSocketAck<T> | 'no_ack';

export const useSessionChatSocket = (enabled: boolean, handlers: ISessionChatSocketHandlers) => {
  const socketRef = useRef<Socket | null>(null);
  const handlersRef = useRef(handlers);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  useEffect(() => {
    if (!enabled) return undefined;
    const token = getCookie(storageKeys.cookies.jwtToken);
    if (!token || !baseUrl) return undefined;

    const socket = io(baseUrl, {
      transports: ['websocket', 'polling'],
      auth: { 'x-access-token': token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    });
    socketRef.current = socket;
    let hasConnectedBefore = false;

    const handleConnect = () => {
      setConnected(true);
      if (hasConnectedBefore) handlersRef.current.onReconnect?.();
      hasConnectedBefore = true;
    };
    const handleDisconnect = () => setConnected(false);
    const handleMessage = (event: IChatSocketMessageEvent) => {
      if (event?.sessionId && event?.message?._id) handlersRef.current.onMessage?.(event);
    };
    const handleTyping = (event: IChatSocketTypingEvent) => {
      if (event?.sessionId) handlersRef.current.onTyping?.(event);
    };
    const handleRead = (event: IChatSocketReadEvent) => {
      if (event?.sessionId) handlersRef.current.onRead?.(event);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('session_message', handleMessage);
    socket.on('session_typing_status', handleTyping);
    socket.on('session_read_receipt', handleRead);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('session_message', handleMessage);
      socket.off('session_typing_status', handleTyping);
      socket.off('session_read_receipt', handleRead);
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [enabled]);

  /** Emits with an ack. Resolves 'no_ack' when disconnected or the ack does not arrive in time. */
  const emitWithAck = useCallback(
    <T>(event: string, payload: unknown, timeoutMs: number) =>
      new Promise<TEmitResult<T>>(resolve => {
        const socket = socketRef.current;
        if (!socket || !socket.connected) {
          resolve('no_ack');
          return;
        }
        socket
          .timeout(timeoutMs)
          .emit(event, payload, (err: Error | null, res: TChatSocketAck<T>) => {
            if (err || !res || typeof res !== 'object') resolve('no_ack');
            else resolve(res);
          });
      }),
    []
  );

  /** Fire-and-forget emit (typing). Silently skipped while disconnected. */
  const emit = useCallback((event: string, payload: unknown) => {
    const socket = socketRef.current;
    if (socket?.connected) socket.emit(event, payload);
  }, []);

  return { connected, emitWithAck, emit };
};
