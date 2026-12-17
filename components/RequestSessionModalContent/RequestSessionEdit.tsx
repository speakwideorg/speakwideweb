import StripeSection from '@/components/PaymentMethodMain/StripeSection';
import { queryKeys } from '@/config/constants';
import { queryClient } from '@/pages/_app';
import { CalendarMonth } from '@mui/icons-material';
import { Box, Chip, Grid, Paper, Stack, Typography } from '@mui/material';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import dayjs from 'dayjs';
import { useState } from 'react';
import toast from 'react-hot-toast';
import PaymentProcessor from '../PaymentMethodMain/PaymentProcessor';
import SessionEditForm from './SessionEditForm';

interface IRequestSessionEditProps {
  handleClose: () => void;
  id: string;
  BottomButtonText?: string;
}
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const RequestSessionEdit = ({ id, handleClose }: IRequestSessionEditProps) => {
  const [editState, setEditState] = useState<'form' | 'card'>('form');
  const [paymentData, setPaymentData] = useState({
    extraAmount: 0,
    before_price: 0,
    platform_fee_amount: 0,
    paymentIntentId: '',
    paymentMethodId: '',
    clientSecret: '',
  });

  const handleCompletion = () => {
    toast.success('Session modified successfully!');
    queryClient.invalidateQueries({ queryKey: ['user-session-list'] });
    queryClient.invalidateQueries({
      queryKey: queryKeys.interpreterSessionDetail(id),
    });
    handleClose();
  };

  const [adjustedData, setAdjustedData] = useState({
    existingStart: '',
    existingEnd: '',
    requestedStart: '',
    requestedEnd: '',
    finalStart: '',
    finalEnd: '',
    existingDurationInMinutes: 0,
    newDurationInMinutes: 0,
    extraAmount: 0,
  });

  const extraMinutes = Math.max(
    0,
    adjustedData.newDurationInMinutes - adjustedData.existingDurationInMinutes
  );

  if (editState === 'card') {
    return (
      <Box sx={{ pb: 2 }}>
        <Paper
          elevation={0}
          sx={{
            p: 3,
            bgcolor: 'background.paper',
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            mb: 3,
          }}
        >
          <Typography variant='h6' fontWeight={700} color='text.primary' gutterBottom>
            Session Adjustment Summary
          </Typography>
          <Typography variant='body2' color='text.secondary' mb={2}>
            Review your updated schedule and additional charge details below.
          </Typography>

          <Grid container spacing={2}>
            {/* Existing Session */}
            <Grid item xs={12} sm={6}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: '#f8fafc',
                  borderRadius: 2,
                  border: '1px solid #e2e8f0',
                  height: '100%',
                }}
              >
                <Stack direction='row' alignItems='center' justifyContent='space-between' mb={1.5}>
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    fontWeight={700}
                    letterSpacing={0.5}
                  >
                    PREVIOUS SCHEDULE
                  </Typography>
                  <Chip
                    label={`${adjustedData.existingDurationInMinutes} mins`}
                    size='small'
                    variant='outlined'
                    sx={{ height: 22, fontSize: '0.75rem', fontWeight: 600 }}
                  />
                </Stack>
                <Stack spacing={1}>
                  <Box display='flex' alignItems='center' gap={1}>
                    <CalendarMonth fontSize='small' sx={{ color: 'text.secondary' }} />
                    <Box>
                      <Typography variant='caption' color='text.secondary' display='block'>
                        Start
                      </Typography>
                      <Typography variant='body2' fontWeight={600}>
                        {dayjs(adjustedData.existingStart).format('MMM D, YYYY h:mm A')}
                      </Typography>
                    </Box>
                  </Box>
                  <Box display='flex' alignItems='center' gap={1}>
                    <CalendarMonth fontSize='small' sx={{ color: 'text.secondary' }} />
                    <Box>
                      <Typography variant='caption' color='text.secondary' display='block'>
                        End
                      </Typography>
                      <Typography variant='body2' fontWeight={600}>
                        {dayjs(adjustedData.existingEnd).format('MMM D, YYYY h:mm A')}
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Box>
            </Grid>

            {/* New Session */}
            <Grid item xs={12} sm={6}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: '#f0f7ff',
                  borderRadius: 2,
                  border: '1px solid #bae6fd',
                  height: '100%',
                }}
              >
                <Stack direction='row' alignItems='center' justifyContent='space-between' mb={1.5}>
                  <Typography
                    variant='caption'
                    color='primary.main'
                    fontWeight={700}
                    letterSpacing={0.5}
                  >
                    NEW ADJUSTED SCHEDULE
                  </Typography>
                  <Chip
                    label={`${adjustedData.newDurationInMinutes} mins`}
                    size='small'
                    color='primary'
                    sx={{ height: 22, fontSize: '0.75rem', fontWeight: 600 }}
                  />
                </Stack>
                <Stack spacing={1}>
                  <Box display='flex' alignItems='center' gap={1}>
                    <CalendarMonth fontSize='small' color='primary' />
                    <Box>
                      <Typography variant='caption' color='text.secondary' display='block'>
                        Start
                      </Typography>
                      <Typography variant='body2' fontWeight={600} color='primary.main'>
                        {dayjs(adjustedData.finalStart).format('MMM D, YYYY h:mm A')}
                      </Typography>
                    </Box>
                  </Box>
                  <Box display='flex' alignItems='center' gap={1}>
                    <CalendarMonth fontSize='small' color='primary' />
                    <Box>
                      <Typography variant='caption' color='text.secondary' display='block'>
                        End
                      </Typography>
                      <Typography variant='body2' fontWeight={600} color='primary.main'>
                        {dayjs(adjustedData.finalEnd).format('MMM D, YYYY h:mm A')}
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {paymentData.clientSecret && (
          <Box sx={{ mt: 2 }}>
            <Elements
              stripe={stripePromise}
              options={{
                clientSecret: paymentData.clientSecret,
              }}
            >
              <PaymentProcessor
                clientSecret={paymentData.clientSecret}
                paymentMethodId={paymentData.paymentMethodId}
                amount={paymentData.extraAmount}
                before_price={paymentData.before_price}
                platform_fee_amount={paymentData.platform_fee_amount}
                sessionFeeLabel={`Extra duration session fee${extraMinutes > 0 ? ` (${extraMinutes} mins extra)` : ''}`}
                onSuccess={() => {
                  handleCompletion();
                }}
              >
                <Typography className='languageListTitle' py={1.5} fontWeight={600}>
                  Select Payment Method
                </Typography>
                <StripeSection
                  cardAddSuccess={() => {
                    queryClient.invalidateQueries({
                      queryKey: queryKeys.createSetupIntent,
                    });
                  }}
                  getPaymentMethodId={id => {
                    setPaymentData(prev => ({ ...prev, paymentMethodId: id }));
                  }}
                />
              </PaymentProcessor>
            </Elements>
          </Box>
        )}
      </Box>
    );
  }

  return (
    <SessionEditForm
      id={id}
      handleClose={data => {
        if (data?.duration_comparision?.extraAmount) {
          setPaymentData({
            extraAmount: data.duration_comparision.extraAmount,
            before_price: data.duration_comparision.before_price || 0,
            platform_fee_amount: Number(data.duration_comparision.platform_fee_amount || 0),
            paymentIntentId: data?.paymentIntentId || '',
            paymentMethodId: '',
            clientSecret: data?.clientSecret || (data as any)?.client_secret || '',
          });
          setAdjustedData({
            ...data.duration_comparision,
          });
          setEditState('card');
        } else {
          handleCompletion();
        }
      }}
    />
  );
};

export default RequestSessionEdit;
