import {
  checkSsoDomainApi,
  initiateSsoApi,
  loginUserApi,
  resendEmailOtpApi,
  resendPhoneOtpApi,
} from '@/api/functions/auth.api';
import { storageKeys } from '@/config/constants';
import { trackLogin } from '@/lib/analytics';
import { refreshFCMToken, requestNotificationPermission } from '@/lib/fcm-helpers';
import { isSubscriptionActiveOrTrial } from '@/lib/functions/_helpers.lib';
import {
  getCookie,
  getFromSessionStorage,
  saveInSessionStorage,
  setCookieClient,
} from '@/lib/functions/storage.lib';
import { userLoginSchema } from '@/lib/schema/auth.schema';
import { AuthContent } from '@/styles/StyledComponents/AuthWrapperStyled';
import { ILoginRes } from '@/typescript/interface/auth.interface';
import InputFieldCommon from '@/ui/CommonInput/CommonInput';
import MailIcon from '@/ui/Icons/MailIcon';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Checkbox, Divider, FormControlLabel, Grid2, Stack } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import * as yup from 'yup';
import ButtonCommon from '../../common/ButtonCommon';

import Image from 'next/image';

type TLoginFormData = yup.InferType<typeof userLoginSchema>;

export default function LoginUser() {
  const router = useRouter();
  const paymentPhone = router.query?.device === 'phone';
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSsoRedirecting, setIsSsoRedirecting] = useState(false);
  const [workEmail, setWorkEmail] = useState('');

  const resendOtpPhoneMutation = useMutation({
    mutationFn: resendPhoneOtpApi,
    onSuccess: () => {
      toast.success('OTP successfully sent to your phone.');
    },
  });

  const resendOtpEmailMutation = useMutation({
    mutationFn: resendEmailOtpApi,
    onSuccess: () => {
      toast.success('OTP successfully sent to your email.');
      const phone = getFromSessionStorage(storageKeys.sessionStorage.otpPhone);
      resendOtpPhoneMutation.mutate({ phone: phone as string, role: 'user', type: 'phone' });
    },
  });

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(userLoginSchema),
    defaultValues: {
      email: '',
      password: '',
      remember: true,
    },
  });

  const remember = watch('remember');

  const handleUserLoginSuccess = (data: ILoginRes) => {
    const LoginData = data.data;

    if (!LoginData.isEmailOtpVerified) {
      toast.error('Please verify email and phone number.');
      resendOtpEmailMutation.mutate({ email: LoginData.email, role: 'user', type: 'email' });

      const emailStoreSuccess = saveInSessionStorage(
        storageKeys.sessionStorage.otpEmail,
        LoginData.email
      );
      const phoneStoreSuccess = saveInSessionStorage(
        storageKeys.sessionStorage.otpPhone,
        LoginData.phone
      );
      saveInSessionStorage(
        storageKeys.sessionStorage.hasSmsConsent,
        String(LoginData.has_sms_consent)
      );
      if (emailStoreSuccess && phoneStoreSuccess) {
        router.push('/auth/verify-otp/');
      }
      return;
    }
    if (!LoginData.isPhoneOtpVerified && LoginData.has_sms_consent) {
      toast.error('Please verify phone number.');
      resendOtpPhoneMutation.mutate({ phone: LoginData.phone, role: 'user', type: 'phone' });
      const phoneStoreSuccess = saveInSessionStorage(
        storageKeys.sessionStorage.otpPhone,
        LoginData.phone
      );

      if (phoneStoreSuccess && LoginData.has_sms_consent) {
        router.push('/auth/verify-otp-phone');
      }
      return;
    }
    if (!LoginData.isBusinessAdded) {
      toast.error('Please add business data.');
      setCookieClient(storageKeys.cookies.onBoardToken, data.token);
      setCookieClient(storageKeys.cookies.userRole, 'user');
      trackLogin('client', 'onboarding');
      router.push('/user/onboard/business-details');
      return;
    }

    if (!isSubscriptionActiveOrTrial(LoginData?.subscriptionDetails)) {
      if (LoginData?.subscriptionDetails) {
        toast.error('Subscription expired.');
      } else {
        toast.error('Please subscribe a plan.');
      }
      setCookieClient(storageKeys.cookies.onBoardToken, data.token);
      setCookieClient(storageKeys.cookies.userRole, 'user');
      trackLogin('client', 'onboarding');
      router.push('/user/payment/pricing/');
      return;
    }

    refreshFCMToken();
    toast.success('Login successful.');
    setCookieClient(storageKeys.cookies.jwtToken, data.token);
    setCookieClient(storageKeys.cookies.userRole, 'user');
    if (remember && data.refresh_token) {
      setCookieClient(storageKeys.cookies.refreshToken, data.refresh_token);
    }
    trackLogin('client', 'active');
    router.push('/user/dashboard/');
  };

  const loginMutation = useMutation({
    mutationFn: loginUserApi,
    onSuccess: handleUserLoginSuccess,
    onSettled: () => setIsSubmitting(false),
  });

  const initiateSsoMutation = useMutation({
    mutationFn: initiateSsoApi,
    onSuccess: data => {
      if (data?.authorizationURL) {
        window.location.assign(data.authorizationURL);
      } else {
        toast.error('Failed to initiate SSO login. Authorization URL not found.');
        setIsSsoRedirecting(false);
      }
    },
    onError: () => {
      toast.error('Failed to initiate SSO login.');
      setIsSsoRedirecting(false);
    },
  });

  const checkSsoDomainMutation = useMutation({
    mutationFn: checkSsoDomainApi,
    onSuccess: data => {
      if (!data.ssoEnabled) {
        toast.error('Company SSO is not enabled for this email domain.');
        return;
      }

      const domain = workEmail.split('@')[1]?.toLowerCase() || '';
      toast.success(`Company SSO found${data.orgName ? ` for ${data.orgName}` : ''}.`);

      if (paymentPhone) {
        setCookieClient('device-payment', 'true');
      }
      setIsSsoRedirecting(true);
      initiateSsoMutation.mutate({ domain, platform: 'web' });
    },
  });

  const onSubmit = async (data: TLoginFormData) => {
    setIsSubmitting(true);
    if (paymentPhone) {
      setCookieClient('device-payment', 'true');
    }
    let deviceToken = getCookie(storageKeys.cookies.fcmToken);

    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted' || Notification.permission === 'default') {
        try {
          const token = await requestNotificationPermission(true);
          if (token) {
            deviceToken = token;
          }
        } catch (err) {
          console.error('❌ [User Login] Error in requestNotificationPermission:', err);
        }
      }
    }

    loginMutation.mutate({
      user_name: data.email,
      password: data.password,
      deviceToken: deviceToken || '',
    });
    return data;
  };

  const handleCheckCompanySso = () => {
    const email = workEmail.trim().toLowerCase();
    const domain = email.split('@')[1] || '';

    if (!email || !domain) {
      toast.error('Please enter your work email.');
      return;
    }

    checkSsoDomainMutation.mutate({ email });
  };

  return (
    <AuthContent>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid2 container spacing={2}>
          <Grid2 size={{ xs: 12 }}>
            <Controller
              name='email'
              control={control}
              render={({ field }) => (
                <InputFieldCommon
                  labelName='Email'
                  placeholder='Enter your email'
                  endAdornment={<MailIcon />}
                  {...field}
                  error={!!errors.email}
                  helperText={errors.email?.message}
                />
              )}
            />
          </Grid2>
          <Grid2 size={{ xs: 12 }}>
            <Controller
              name='password'
              control={control}
              render={({ field }) => (
                <InputFieldCommon
                  labelName='Password'
                  placeholder='Enter your password'
                  isPassword
                  {...field}
                  error={!!errors.password}
                  helperText={errors.password?.message}
                />
              )}
            />
          </Grid2>
          <Grid2 size={{ xs: 12 }}>
            <Stack
              direction='row'
              alignItems='center'
              justifyContent='space-between'
              className='remember-sec'
            >
              <Controller
                name='remember'
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} disableRipple />}
                    label='Remember me'
                  />
                )}
              />
              <Link href='/auth/forgot-password?role=user' className='forgot-password-link'>
                Forgot Password?
              </Link>
            </Stack>
          </Grid2>
          <Grid2 size={{ xs: 12 }}>
            <ButtonCommon
              type='submit'
              variant='contained'
              color='primary'
              className='primary-gradiant-btn'
              fullWidth
              isLoading={isSubmitting || loginMutation.isPending}
            >
              Login
            </ButtonCommon>
          </Grid2>
        </Grid2>
      </form>

      <Box py={2}>
        <Divider>or</Divider>
      </Box>

      <form
        onSubmit={e => {
          e.preventDefault();
          handleCheckCompanySso();
        }}
      >
        <Grid2 container spacing={2}>
          <Grid2 size={{ xs: 12 }}>
            <InputFieldCommon
              labelName='Work Email'
              placeholder='you@yourcompany.com'
              endAdornment={<MailIcon />}
              value={workEmail}
              onChange={event => {
                setWorkEmail(event.target.value);
              }}
            />
          </Grid2>
          <Grid2 size={{ xs: 12 }}>
            <ButtonCommon
              type='submit'
              variant='outlined'
              color='primary'
              fullWidth
              disabled={
                loginMutation.isPending || checkSsoDomainMutation.isPending || isSsoRedirecting
              }
              isLoading={checkSsoDomainMutation.isPending || isSsoRedirecting}
            >
              Continue with SSO
            </ButtonCommon>
          </Grid2>
        </Grid2>
      </form>

      <Box
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2 }}
        height={80}
      >
        <Link
          href={'https://play.google.com/store/apps/details?id=com.speakwideuser'}
          target='_blank'
        >
          <Image src={'/assets/icons/google-play.svg'} alt='icon485' height={100} width={100} />
        </Link>

        <Link href={'https://apps.apple.com/in/app/speakwide-client/id6756369423'} target='_blank'>
          <Image
            src={'/assets/icons/app-store-apple-logo.svg'}
            alt='icon485'
            height={100}
            width={100}
          />
        </Link>
      </Box>
    </AuthContent>
  );
}
