import { useConfirmPayment } from '@/hooks/useConfirmPayment';
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { useStripe } from '@stripe/react-stripe-js';
import { useRef, useState } from 'react';
import toast from 'react-hot-toast';

interface IPaymentProcessorProps {
  clientSecret: string;
  paymentMethodId: string;
  amount?: number;
  price?: number;
  before_price?: number;
  platform_fee_amount?: string | number;
  sessionFeeLabel?: string;
  children?: React.ReactNode;
  onSuccess?: () => void;
  /** A bank (ACH) payment was accepted and is clearing. Defaults to onSuccess. */
  onPending?: () => void;
  onError?: (error: string) => void;
}

export default function PaymentProcessor({
  clientSecret,
  paymentMethodId,
  amount,
  price,
  before_price: beforePrice,
  platform_fee_amount: platformFeeAmount,
  sessionFeeLabel,
  children,
  onSuccess,
  onPending,
  onError,
}: IPaymentProcessorProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [paymentPending, setPaymentPending] = useState(false);

  const paymentAttemptedRef = useRef(false);
  const confirmPaymentMutation = useConfirmPayment({
    onSuccessServer: () => {
      setPaymentCompleted(true);
      toast.success('Payment successful!');
      setIsProcessing(false);
      onSuccess?.();
    },
    onPendingServer: message => {
      // The bank is clearing the payment: never offer to pay again.
      setPaymentPending(true);
      setIsProcessing(false);
      toast(message, { duration: 10000 });
      (onPending ?? onSuccess)?.();
    },
    onErrorServer: () => {
      setIsProcessing(false);
      paymentAttemptedRef.current = false;
      const msg =
        'We could not confirm this payment. Please check your requests before trying again.';
      onError?.(msg);
    },
  });

  const stripe = useStripe();

  const handlePayment = async () => {
    // Guard against multiple calls
    if (!stripe || !clientSecret || isProcessing || paymentCompleted || paymentPending) {
      return;
    }

    // Prevent double execution (React StrictMode, double clicks, etc.)
    if (paymentAttemptedRef.current) {
      toast.error('Payment is already being processed');
      return;
    }

    paymentAttemptedRef.current = true;
    setIsProcessing(true);

    try {
      const returnUrl =
        typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';

      const { error, paymentIntent } = await stripe.confirmPayment({
        clientSecret,
        confirmParams: {
          return_url: returnUrl,
          ...(paymentMethodId ? { payment_method: paymentMethodId } : {}),
        },
        redirect: 'if_required', // Only redirect if payment method requires it
      });

      if (error) {
        const errorMessage = error.message || 'Payment failed';
        toast.error(errorMessage);
        onError?.(errorMessage);
        setIsProcessing(false);
        paymentAttemptedRef.current = false;
      } else if (paymentIntent?.id) {
        confirmPaymentMutation.mutate(paymentIntent.id);
      }
    } catch (error) {
      const errorMessage = 'An error occurred during payment';
      toast.error(errorMessage);
      onError?.(errorMessage);
      console.error('Payment Error:', error);
      setIsProcessing(false);
      paymentAttemptedRef.current = false;
    }
  };

  const totalAmount = Number(amount || 0);
  const platformFee = Number(platformFeeAmount || 0);
  const beforePriceVal = beforePrice !== undefined ? Number(beforePrice) : undefined;
  const priceVal = price !== undefined ? Number(price) : undefined;
  const baseSessionPrice =
    beforePriceVal ??
    (priceVal !== undefined && priceVal !== totalAmount
      ? priceVal
      : totalAmount > 0
        ? Math.max(0, totalAmount - platformFee)
        : 0);

  const platformFeePercentRaw =
    baseSessionPrice > 0 && platformFee > 0 ? (platformFee / baseSessionPrice) * 100 : 0;
  const platformFeePercent = platformFeePercentRaw
    ? Number.isInteger(platformFeePercentRaw)
      ? platformFeePercentRaw
      : Number(platformFeePercentRaw.toFixed(1))
    : 0;

  return (
    <Box sx={{ my: 2 }}>
      {(totalAmount > 0 || priceVal !== undefined || beforePriceVal !== undefined) && (
        <Box
          sx={{
            mb: 3,
            p: 2.5,
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 2,
          }}
        >
          <Typography
            variant='h6'
            sx={{ mb: 1.5, fontWeight: 600, fontSize: '1rem', color: 'text.primary' }}
          >
            Price Breakdown
          </Typography>

          <Stack spacing={1} sx={{ mb: 1.5 }}>
            {baseSessionPrice > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant='body2' color='text.secondary'>
                  {sessionFeeLabel || 'Session Fee'}
                </Typography>
                <Typography
                  variant='body2'
                  fontWeight={500}
                  sx={{ textAlign: 'right', ml: 'auto' }}
                >
                  ${baseSessionPrice.toFixed(2)}
                </Typography>
              </Box>
            )}

            {platformFee > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant='body2' color='text.secondary'>
                  Speakwide Platform Fee{platformFeePercent ? ` (${platformFeePercent}%)` : ''}
                </Typography>
                <Typography
                  variant='body2'
                  fontWeight={500}
                  sx={{ textAlign: 'right', ml: 'auto' }}
                >
                  ${platformFee.toFixed(2)}
                </Typography>
              </Box>
            )}
          </Stack>

          <Box
            sx={{
              pt: 1.5,
              borderTop: '1px dashed #cbd5e1',
              display: 'flex',
              justify: 'space-between',
              alignItems: 'center',
              width: '100%',
            }}
          >
            <Typography variant='subtitle1' fontWeight={600}>
              Total Due
            </Typography>
            <Typography
              variant='h6'
              color='primary.main'
              fontWeight={700}
              sx={{ textAlign: 'right', ml: 'auto' }}
            >
              ${totalAmount.toFixed(2)}
            </Typography>
          </Box>
        </Box>
      )}

      {children}

      <Button
        type='button'
        variant='contained'
        color='primary'
        fullWidth
        onClick={handlePayment}
        disabled={
          !stripe ||
          !clientSecret ||
          !paymentMethodId ||
          isProcessing ||
          paymentCompleted ||
          paymentPending
        }
      >
        {paymentCompleted ? (
          'Payment Completed ✓'
        ) : paymentPending ? (
          'Bank Payment Processing'
        ) : isProcessing ? (
          <>
            <CircularProgress size={20} color='inherit' sx={{ mr: 1 }} />
            Processing Payment...
          </>
        ) : (
          'Confirm Payment'
        )}
      </Button>

      {!stripe && (
        <Typography variant='caption' color='error' sx={{ mt: 1, display: 'block' }}>
          Loading payment system...
        </Typography>
      )}

      {paymentCompleted && (
        <Typography
          variant='caption'
          color='success.main'
          sx={{ mt: 1, display: 'block', textAlign: 'center' }}
        >
          ✓ Payment has been successfully processed
        </Typography>
      )}

      {paymentPending && (
        <Typography
          variant='caption'
          color='text.secondary'
          sx={{ mt: 1, display: 'block', textAlign: 'center' }}
        >
          Your bank is clearing this payment. Your booking is confirmed once it clears.
        </Typography>
      )}
    </Box>
  );
}
