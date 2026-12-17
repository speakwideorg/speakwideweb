// hooks/utils/useSupportSocket.ts
import { baseUrl } from '@/api/endpoints';
import { storageKeys } from '@/config/constants';
import { getCookie } from '@/lib/functions/storage.lib';
import { IChatMsg } from '@/typescript/types/chat.types';
import { useEffect, useRef, useState } from 'react';
import { Socket, io } from 'socket.io-client';

export const useSupportSocket = (userId: string, roomId: string) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<IChatMsg[]>([]);
  const socketRef = useRef<Socket | null>(null);

  const getAuthToken = () => getCookie(storageKeys.cookies.jwtToken);

  useEffect(() => {
    if (!userId || !roomId) return;

    const token = getAuthToken();
    if (!token) return;

    // Initialize socket connection
    const socketInstance = io(baseUrl, {
      transports: ['websocket', 'polling'],
      auth: { 'x-access-token': token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 10,
    });

    socketRef.current = socketInstance;
    setSocket(socketInstance);

    const handleConnect = () => {
      // Emit read message event for support
      socketInstance.emit('support_read_message', { room_id: roomId });
    };

    socketInstance.on('connect', handleConnect);
    if (socketInstance.connected) {
      handleConnect();
    }

    const handleNewMessage = (rawMessage: any) => {
      if (!rawMessage) return;

      const formattedMessage: IChatMsg = {
        _id: rawMessage._id || `msg-${Date.now()}-${Math.random()}`,
        sender_id: rawMessage.sender_id || rawMessage.sender_data?._id || '',
        text: rawMessage.text || '',
        chat_date: rawMessage.chat_date ? new Date(rawMessage.chat_date) : new Date(),
        sender_type: rawMessage.sender_type,
        chat_type: rawMessage.chat_type || 'text',
        files: rawMessage.files || [],
        sender_data: rawMessage.sender_data,
      };

      setMessages(prev => {
        // Remove temp message matching text and sender
        const filtered = prev.filter(
          m =>
            !(
              m._id.startsWith('temp-') &&
              m.text === formattedMessage.text &&
              m.sender_id === formattedMessage.sender_id
            )
        );

        // Check if message already exists by ID
        const exists = filtered.some(m => m._id === formattedMessage._id);
        if (exists) return prev;

        return [...filtered, formattedMessage];
      });
    };

    // Listen on all possible socket event formats for admin & support messages
    const eventsToListen = [
      `${roomId}_${userId}_support_new_message`,
      `${roomId}_support_new_message`,
      `${roomId}_new_message`,
      `support_new_message`,
      `${roomId}_${userId}_support_dispute_new_message`,
    ];

    eventsToListen.forEach(event => {
      socketInstance.on(event, handleNewMessage);
    });

    socketInstance.on('disconnect', () => {
      console.warn('❌ Support socket disconnected');
    });

    socketInstance.on('error', error => {
      console.error('⚠️ Support socket error:', error);
    });

    // Cleanup on unmount
    return () => {
      eventsToListen.forEach(event => {
        socketInstance.off(event, handleNewMessage);
      });
      socketInstance.off('connect', handleConnect);
      socketInstance.disconnect();
      socketRef.current = null;
      setSocket(null);
    };
  }, [userId, roomId]);

  return {
    socket,
    messages,
    setMessages,
  };
};
