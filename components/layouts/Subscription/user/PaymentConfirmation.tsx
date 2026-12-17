import { getSubscriptionDetailsApi } from '@/api/functions/pyment';
import { useUserData } from '@/hooks/react-query/useVisitor';
import assest from '@/json/assest';
import { onboardingTokenConvert } from '@/lib/functions/_helpers.lib';
import { PaymentConfirmationMainWrapper } from '@/styles/StyledComponents/PaymentConfirmationMainWrapper';
import InvoiceBtnIcon from '@/ui/Icons/InvoiceBtnIcon';
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Grid2,
  List,
  ListItem,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { destroyCookie, parseCookies } from 'nookies';
import { useEffect } from 'react';
import InvitationForm from './InvitationForm';

function PaymentConfirmationUser() {
  const router = useRouter();
  const { subscriptionId } = router.query;
  const { userData, invalidateUserData } = useUserData();
  const cookies = parseCookies();

  const isAppPayment = cookies['device-payment'] === 'true';

  const subscriptionDetailQeury = useQuery({
    queryKey: [subscriptionId],
    queryFn: () => getSubscriptionDetailsApi(subscriptionId as string),
    enabled: router.isReady && typeof subscriptionId === 'string',
    refetchOnMount: true,
    retry: failureCount => {
      return failureCount < 5;
    },
    retryDelay: 2000,
  });

  const subscriptionData = subscriptionDetailQeury.data?.data || null;

  useEffect(() => {
    if (router.isReady) {
      invalidateUserData();
      onboardingTokenConvert();
    }
  }, [router.isReady]);

  const inviteUserNumber =
    typeof subscriptionData?.plan?.plans?.no_of_users === 'number' &&
    !isNaN(subscriptionData?.plan?.plans?.no_of_users)
      ? subscriptionData?.plan?.plans?.no_of_users
      : 0;

  const isLoadingData =
    !router.isReady ||
    subscriptionDetailQeury.isLoading ||
    subscriptionDetailQeury.isFetching ||
    (typeof subscriptionId === 'string' && !subscriptionData);

  if (isLoadingData) {
    return (
      <Box height={'40vh'} sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  const planTitle =
    subscriptionData?.planName || userData?.subscriptionDetails?.planDetails?.title || 'Plan';

  const isFreePlan =
    Boolean(subscriptionData) &&
    (Number(subscriptionData?.transactionAmount ?? 0) === 0 ||
      (subscriptionData as any)?.isFree === true ||
      subscriptionData?.planName?.toLowerCase()?.includes('free') ||
      subscriptionData?.planName?.toLowerCase()?.includes('bronze'));

  const rawPaymentDate =
    subscriptionData?.transactionDateTime ||
    (subscriptionData as any)?.currentPeriodStart ||
    (subscriptionData as any)?.plan?.updatedAt ||
    (subscriptionData as any)?.plan?.createdAt;

  const formattedPaymentDate =
    rawPaymentDate && dayjs(rawPaymentDate).isValid()
      ? dayjs(rawPaymentDate).format('MMMM D, YYYY')
      : dayjs().format('MMMM D, YYYY');

  return (
    <PaymentConfirmationMainWrapper>
      <Box className='paymentConfirmation_mainWrapper'>
        <Image
          src={assest.paymentConfirmationBg}
          alt='bg-image'
          width={1920}
          height={1800}
          className='bgShapeImg'
        />
        <Container fixed maxWidth='lg'>
          <Grid2 container spacing={{ lg: 6, md: 3, xs: 2.5 }}>
            <Grid2 size={{ lg: 7.5, md: 6.5, xs: 12 }}>
              <Box className='wrapper_leftInfoBox'>
                <Typography variant='h1'>
                  {isFreePlan ? 'Subscription Confirmed!' : 'Your Payment is Successful!'}
                </Typography>
                <Box className='wrapper_innerAllinfo'>
                  <Typography variant='body1'>
                    {isFreePlan ? (
                      <>
                        Hello {userData?.full_name}, Thank you for subscribing to the{' '}
                        <Typography variant='caption'>{planTitle}</Typography> plan on
                        <Typography variant='caption'> {formattedPaymentDate} </Typography>{' '}
                      </>
                    ) : (
                      <>
                        Hello {userData?.full_name}, Thank you for your payment of{' '}
                        <Typography variant='caption'>
                          ${subscriptionData?.transactionAmount || '0'}
                        </Typography>{' '}
                        on
                        <Typography variant='caption'> {formattedPaymentDate} </Typography>{' '}
                      </>
                    )}
                  </Typography>
                  <Typography variant='body1' className='boldTxtTitle'>
                    Thank You For Using Speakwide!
                  </Typography>
                  <Box className='invoiceBtn'>
                    {subscriptionData?.invoiceUrl && (
                      <Link href={subscriptionData?.invoiceUrl}>
                        <InvoiceBtnIcon />
                        <Typography variant='caption'>View Invoice</Typography>
                      </Link>
                    )}
                  </Box>

                  {inviteUserNumber ? <InvitationForm slotNumber={inviteUserNumber - 1} /> : null}

                  {isAppPayment ? (
                    <Button
                      type='button'
                      variant='contained'
                      color='primary'
                      className='goDashboardBtn'
                      onClick={() => {
                        destroyCookie(null, 'device-payment', { path: '/' });
                        window.location.href = 'https://speakwide.com/app/login';
                      }}
                    >
                      Go to App
                    </Button>
                  ) : (
                    <Button
                      type='button'
                      variant='contained'
                      color='primary'
                      className='goDashboardBtn'
                      onClick={() => router.push('/user/dashboard')}
                    >
                      Go to Dashboard
                    </Button>
                  )}
                </Box>
              </Box>
            </Grid2>
            <Grid2 size={{ lg: 4.5, md: 5.5, xs: 12 }}>
              <Box className='planSummeryInfo'>
                <Typography variant='h2'>Payment Info</Typography>
                <Box className='wrapPlanInfo'>
                  <List disablePadding>
                    <ListItem disablePadding>
                      <Typography variant='body1'>Total</Typography>
                      <Typography variant='caption'>
                        {isFreePlan ? 'Free' : `$${subscriptionData?.transactionAmount || '0'}`}
                      </Typography>
                    </ListItem>
                    <ListItem disablePadding>
                      <Typography variant='body1'>Payment Plan</Typography>
                      <Typography variant='caption'>{planTitle}</Typography>
                    </ListItem>
                    {subscriptionData?.transactionId && (
                      <ListItem disablePadding>
                        <Typography variant='body1'>Transaction Id</Typography>
                        <Typography variant='caption'>{subscriptionData?.transactionId}</Typography>
                      </ListItem>
                    )}

                    <ListItem disablePadding>
                      <Typography variant='body1'>Payment Date</Typography>
                      <Typography variant='caption'>{formattedPaymentDate}</Typography>
                    </ListItem>
                  </List>
                </Box>
              </Box>
            </Grid2>
          </Grid2>
        </Container>
      </Box>
    </PaymentConfirmationMainWrapper>
  );
}

export default PaymentConfirmationUser;
