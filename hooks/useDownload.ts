// hooks/useDownload.ts
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';

interface UseDownloadReturn {
  downloadFile: (url: string, filename?: string) => Promise<void>;
  isDownloading: boolean;
  error: string | null;
}

export const useDownload = (): UseDownloadReturn => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const downloadFile = useCallback(async (url: string, filename?: string) => {
    setIsDownloading(true);
    setError(null);

    const cleanFilename = filename || url.split('/').pop() || 'download';

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = cleanFilename;

      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(blobUrl);
      toast.success('File Downloaded');
    } catch (error) {
      console.warn('Direct fetch download failed, fallback to new tab:', error);
      const a = document.createElement('a');
      a.href = url;
      a.download = cleanFilename;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      setIsDownloading(false);
    }
  }, []);

  return {
    downloadFile,
    isDownloading,
    error,
  };
};
