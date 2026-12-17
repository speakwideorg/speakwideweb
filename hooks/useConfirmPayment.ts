import { paymentStatusApi } from '@/api/functions/pyment';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';

interface IUseConfirmPaymentOptions {
  onSuccessServer: () => void;
  onErrorServer: () => void;
}

export function useConfirmPayment({ onSuccessServer, onErrorServer }: IUseConfirmPaymentOptions) {
  return useMutation({
    mutationFn: paymentStatusApi,
    retry: failureCount => {
      return failureCount < 3;
    },
    retryDelay: () => 3000,
    onSuccess: (data: any) => {
      if (data?.status === false || data?.statusCode >= 400) {
        const errorMessage = data?.message || 'Failed to verify request status on server.';
        toast.error(errorMessage);
        onErrorServer?.();
      } else {
        onSuccessServer();
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to confirm request status on server.';
      toast.error(errorMessage);
      onErrorServer?.();
      console.error('Server confirmation error:', error);
    },
  });
}
