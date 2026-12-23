import { paymentStatusApi } from '@/api/functions/pyment';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export type PaymentCheck =
  | { outcome: 'paid' }
  | { outcome: 'processing'; message: string }
  | { outcome: 'not_paid'; message: string };

const processingMessage =
  'Your bank payment is still processing. We will confirm your booking as soon as your bank clears it, usually within 1 to 4 business days.';
const notPaidMessage = 'Your payment has not been completed yet. Please try again.';

/**
 * Asks the server, which asks Stripe, whether the payment went through. Only Stripe's
 * "succeeded" counts as paid. A bank (ACH) payment that is still clearing is "processing":
 * the booking waits for the bank, and the client must not pay again. Other definite answers
 * (402, 400, 403, 404) are "not paid". Network and server errors are thrown so they are retried.
 */
export async function checkPayment(paymentIntentId: string): Promise<PaymentCheck> {
  try {
    const data = await paymentStatusApi(paymentIntentId);
    if (data?.data?.payment_status === 'succeeded') return { outcome: 'paid' };
    // Older servers answered 200 whatever the status.
    if (data?.data?.payment_status === 'processing') {
      return { outcome: 'processing', message: processingMessage };
    }
    return { outcome: 'not_paid', message: data?.message || notPaidMessage };
  } catch (error: any) {
    const status = error?.response?.status;
    const body = error?.response?.data;
    if (status === 402 && body?.data?.payment_status === 'processing') {
      return { outcome: 'processing', message: body?.message || processingMessage };
    }
    if (status === 400 || status === 402 || status === 403 || status === 404) {
      return { outcome: 'not_paid', message: body?.message || notPaidMessage };
    }
    throw error;
  }
}

interface IUseConfirmPaymentOptions {
  onSuccessServer: () => void;
  onPendingServer: (message: string) => void;
  onErrorServer: () => void;
}

export function useConfirmPayment({
  onSuccessServer,
  onPendingServer,
  onErrorServer,
}: IUseConfirmPaymentOptions) {
  return useMutation({
    mutationFn: checkPayment,
    retry: failureCount => {
      return failureCount < 3;
    },
    retryDelay: () => 3000,
    onSuccess: (result: PaymentCheck) => {
      if (result.outcome === 'paid') {
        onSuccessServer();
      } else if (result.outcome === 'processing') {
        onPendingServer(result.message);
      } else {
        toast.error(result.message);
        onErrorServer?.();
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
