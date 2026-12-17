import { baseUrlMedia } from '@/api/endpoints';
import { IChatMsg, IFileAttachment } from '@/typescript/types/chat.types';
import dayjs from 'dayjs';

export const formatTimestamp = (timestamp: Date) => {
  return dayjs(timestamp).format('hh:mm A');
};

export const getSenderName = (msg: IChatMsg) => {
  if (msg.sender_data?.full_name) return msg.sender_data.full_name;
  if (msg.sender_type === 'admin') return 'Admin';
  if (msg.sender_type === 'client') return 'Client';
  if (msg.sender_type === 'interpreter') return 'Interpreter';
  return 'Unknown';
};

export const getSenderAvatar = (msg: IChatMsg) => {
  return msg.sender_data?.profile_image;
};

export const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return bytes.toFixed(2) + ' KB';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' MB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' GB';
};

export const getFileNameFromUrl = (url: string) => {
  try {
    const urlPath = new URL(url).pathname;
    const fileName = urlPath.split('/').pop();
    return fileName || 'download';
  } catch {
    return 'download';
  }
};

export const downloadFile = (fileName: string) => {
  const cleanBase = (baseUrlMedia || '').replace(/\/+$/, '');
  const cleanFile = (fileName || '').replace(/^\/+/, '');
  const url = `${cleanBase}/uploads/message_files/${cleanFile}`;

  fetch(url)
    .then(res => {
      if (!res.ok) throw new Error('Fetch failed');
      return res.blob();
    })
    .then(blob => {
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = cleanFile;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    })
    .catch(() => {
      const a = document.createElement('a');
      a.href = url;
      a.download = cleanFile;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
};

export const createTempMessage = (
  userId: string,
  senderType: 'client' | 'interpreter',
  messageText: string,
  uploadedFiles: IFileAttachment[],
  userData: any
): IChatMsg => {
  return {
    _id: `temp-${Date.now()}-${Math.random()}`,
    sender_id: userId,
    text: messageText || 'Sent attachments',
    chat_date: new Date(),
    sender_type: senderType,
    chat_type: uploadedFiles.length > 0 ? 'file' : 'text',
    files: uploadedFiles,
    sender_data: {
      _id: userId,
      full_name: userData?.full_name || 'You',
      profile_image: userData?.profile_image || '',
    },
  };
};
