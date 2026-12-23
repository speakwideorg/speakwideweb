import { langListApi } from '@/api/functions/cms.api';
import { createSetupIntentUserApi } from '@/api/functions/pyment';
import PaymentProcessor from '@/components/PaymentMethodMain/PaymentProcessor';
import StripeSection from '@/components/PaymentMethodMain/StripeSection';
import RequestSessionModalContent from '@/components/RequestSessionModalContent/RequestSessionModalContent';
import { queryKeys } from '@/config/constants';
import { useUserData } from '@/hooks/react-query/useVisitor';
import { trackStagedInterpreterRequest } from '@/lib/analytics';
import DashboardWrapper from '@/layout/DashboardWrapper/DashboardWrapper';
import { queryClient } from '@/pages/_app';
import { RequestSessionWrapper } from '@/styles/StyledComponents/RequestSessionWrapper';
import CommonAutocomplete from '@/ui/CommonAutoComplete/CommonAutoComplete';
import CustomButtonPrimary from '@/ui/CustomButtons/CustomButtonPrimary';
import DirectionIcon from '@/ui/Icons/DirectionIcon';
import MuiModalWrapper from '@/ui/Modal/MuiModalWrapper';
import { showWarnToast } from '@/ui/Toast/ToastUtils';
import { Box, Button, Grid2, Stack, Typography } from '@mui/material';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import toast from 'react-hot-toast';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const RequestSession = () => {
  const { userData } = useUserData();
  const isEnterpriseUser = Boolean(userData?.isEnterpriseUser);
  const isInvoicedUser = userData?.billingMode === 'invoiced';
  const languageQuery = useQuery({
    queryKey: queryKeys.langList,
    queryFn: langListApi,
  });

  const setupIntentQuery = useQuery({
    queryKey: queryKeys.createSetupIntent,
    queryFn: createSetupIntentUserApi,
    refetchOnMount: true,
  });

  const clientSecretSetup = setupIntentQuery.data?.data?.clientSecret || undefined;

  const [lang, setLang] = useState<{
    lang1: { value: string; label: string } | null;
    lang2: { value: string; label: string } | null;
  }>({
    lang1: null,
    lang2: null,
  });

  const [paymentMethodId, setPaymentMethodId] = useState('');
  const [paymentMethodType, setPaymentMethodType] = useState<'card' | 'bank'>('card');
  const [savedSessionFormData, setSavedSessionFormData] = useState<any>(null);

  const [paymentData, setPaymentData] = useState<{
    clientSecret: string;
    paymentIntentId: string;
    amount: number;
    platform_fee_amount?: string | number;
    price?: number;
    before_price?: number;
  }>({
    clientSecret: '',
    paymentIntentId: '',
    amount: 0,
    platform_fee_amount: 0,
    price: 0,
    before_price: 0,
  });

  const languages =
    languageQuery.data?.data?.map(item => ({
      value: item._id,
      label: item.language_display_name,
    })) || [];

  const [open, setOpen] = useState(false);
  const handleOpen = () => {
    if (lang.lang1 && lang.lang2 && (paymentMethodId || isEnterpriseUser || isInvoicedUser)) {
      setOpen(true);
      return;
    }
    if (!lang.lang1 || !lang.lang2) {
      showWarnToast('Please select both the languages.');
      return;
    }
    if (!paymentMethodId && !isEnterpriseUser && !isInvoicedUser) {
      showWarnToast('Please select card for payment.');
    }
  };
  // const [isSearch, setIsSearch] = useState(false);
  // const handleSearch = () => {
  //   setIsSearch(!isSearch);
  // };
  const handleCloseModal = () => {
    setOpen(false);
  };

  const resetAllSessionState = () => {
    setOpen(false);
    setSavedSessionFormData(null);
    setPaymentData({
      amount: 0,
      clientSecret: '',
      paymentIntentId: '',
      platform_fee_amount: 0,
      price: 0,
      before_price: 0,
    });
  };

  const handleEditBookingDetails = () => {
    setPaymentData({
      amount: 0,
      clientSecret: '',
      paymentIntentId: '',
      platform_fee_amount: 0,
      price: 0,
      before_price: 0,
    });
  };

  const isBankBlocked = () => {
    if (isEnterpriseUser || isInvoicedUser || paymentMethodType !== 'bank') return false;
    const sessionDate = savedSessionFormData?.sessionDate || dayjs().toDate();
    const startTime = savedSessionFormData?.startTime || dayjs().toDate();
    const startDateTime = dayjs(sessionDate)
      .hour(dayjs(startTime).hour())
      .minute(dayjs(startTime).minute())
      .second(0);
    return startDateTime.diff(dayjs(), 'day', true) < 7;
  };

  const showPaymentProcessor = Boolean(paymentData.clientSecret) && !isBankBlocked();

  return (
    <DashboardWrapper>
      {/* {isSearch ? (
        <SearchNoFoundWraaper>
          <figure>
            <Image width={325} height={325} src={assest.searchIcon} alt='no-found' />
          </figure>
          <Typography>Searching for Interpreter....</Typography>
        </SearchNoFoundWraaper>
      ) : ( */}
      <RequestSessionWrapper>
        <Box className='requestSessionTopBox'>
          <Typography variant='h2' className='requestSessionTitle'>
            <span>Hello</span> {userData?.full_name || ''}!
          </Typography>
          <Typography>Interpreters Are Standing by.....</Typography>
        </Box>
        <Box className='languageListItem'>
          <Typography className='languageListTitle'>Choose Languages for Interpretation</Typography>
          <Box className='mainActocomepetBox'>
            <Grid2 container spacing={{ lg: 1, xs: 2 }} alignItems='center'>
              <Grid2 size={{ lg: 5.75, md: 5, sm: 12, xs: 12 }}>
                <CommonAutocomplete
                  label='English'
                  options={languages}
                  value={lang.lang1}
                  onSelect={data => {
                    setLang(prev => ({ ...prev, lang1: data }));
                  }}
                />
              </Grid2>
              <Grid2 size={{ lg: 0.5, md: 2, sm: 12, xs: 12 }}>
                <Stack direction='row' justifyContent='center'>
                  <Box component='i' lineHeight={0} sx={{ rotate: { md: 'initial', xs: '90deg' } }}>
                    <DirectionIcon />
                  </Box>
                </Stack>
              </Grid2>
              <Grid2 size={{ lg: 5.75, md: 5, sm: 12, xs: 12 }}>
                <CommonAutocomplete
                  label='Spanish'
                  options={languages}
                  value={lang.lang2}
                  onSelect={data => {
                    setLang(prev => ({ ...prev, lang2: data }));
                  }}
                />
              </Grid2>
            </Grid2>
            {!isEnterpriseUser && !isInvoicedUser && (
              <Box py={2}>
                <Typography className='languageListTitle' py={1.5}>
                  Select Your card to make payment for the session
                </Typography>
                {Boolean(clientSecretSetup) && (
                  <Elements options={{ clientSecret: clientSecretSetup }} stripe={stripePromise}>
                    <StripeSection
                      cardAddSuccess={() => {
                        queryClient.invalidateQueries({
                          queryKey: queryKeys.createSetupIntent,
                        });
                      }}
                      getPaymentMethodId={(id, type) => {
                        if (id && id !== paymentMethodId) {
                          setPaymentMethodId(id);
                          setPaymentData({
                            amount: 0,
                            clientSecret: '',
                            paymentIntentId: '',
                            platform_fee_amount: 0,
                            price: 0,
                            before_price: 0,
                          });
                        }
                        if (type) setPaymentMethodType(type);
                      }}
                    />
                  </Elements>
                )}
              </Box>
            )}

            <Stack
              direction='row'
              alignItems='center'
              justifyContent='center'
              className='btnStackWrap'
            >
              <CustomButtonPrimary
                variant='contained'
                color='primary'
                className='primary-gradiant-btn requestSessionBtn'
                onClick={handleOpen}
              >
                Request a Session
              </CustomButtonPrimary>
            </Stack>
          </Box>
        </Box>
      </RequestSessionWrapper>
      {/* )} */}

      {lang.lang1 && lang.lang2 && (
        <MuiModalWrapper
          open={open}
          onClose={handleCloseModal}
          isHeadingContainerWithTitle
          containerHeading='Request an Interpreter'
          className='requestSessionModal'
        >
          {!showPaymentProcessor ? (
            <RequestSessionModalContent
              handleClose={handleCloseModal}
              selectedLang={
                {
                  lang1: lang.lang1,
                  lang2: lang.lang2,
                } as {
                  lang1: { value: string; label: string };
                  lang2: { value: string; label: string };
                }
              }
              paymentMethodId={paymentMethodId}
              paymentMethodType={paymentMethodType}
              isEnterpriseUser={isEnterpriseUser}
              isInvoicedUser={isInvoicedUser}
              savedFormData={savedSessionFormData}
              onFormChange={(formValues: any) => {
                setSavedSessionFormData(formValues);
                if (formValues?.lang1 || formValues?.lang2) {
                  setLang(prev => ({
                    lang1: formValues.lang1 ?? prev.lang1,
                    lang2: formValues.lang2 ?? prev.lang2,
                  }));
                }
              }}
              getPaymentData={(data: any) =>
                setPaymentData({
                  paymentIntentId: data.paymentIntentId,
                  clientSecret: data.clientSecret,
                  amount: data.amount,
                  platform_fee_amount: data.platform_fee_amount,
                  price: data.price,
                  before_price: data.before_price,
                })
              }
              onRequestSuccess={() => {
                toast.success('Session request successful!');
                resetAllSessionState();
              }}
            />
          ) : (
            <Box>
              <Stack direction='row' justifyContent='flex-end' mb={1}>
                <Button
                  size='small'
                  variant='text'
                  color='primary'
                  onClick={handleEditBookingDetails}
                  sx={{ textTransform: 'none', fontWeight: 600 }}
                >
                  ← Edit Session Details
                </Button>
              </Stack>
              <Elements
                stripe={stripePromise}
                options={{
                  clientSecret: paymentData.clientSecret,
                }}
              >
                <PaymentProcessor
                  clientSecret={paymentData.clientSecret}
                  paymentMethodId={paymentMethodId}
                  amount={paymentData.amount}
                  price={paymentData.price}
                  before_price={paymentData.before_price}
                  platform_fee_amount={paymentData.platform_fee_amount}
                  onSuccess={() => {
                    trackStagedInterpreterRequest();
                    toast.success('Session request successful!');
                    resetAllSessionState();
                  }}
                  onPending={() => {
                    // Bank payment clearing: the request waits for the bank (Stripe webhook
                    // notifies interpreters then). Not paid yet, so not counted in GA4.
                    resetAllSessionState();
                  }}
                />
              </Elements>
            </Box>
          )}
        </MuiModalWrapper>
      )}
    </DashboardWrapper>
  );
};

export default RequestSession;
