import { exchangeSsoCodeApi } from '@/api/functions/auth.api';
import { userProfileApi } from '@/api/functions/profile.api';
import { storageKeys } from '@/config/constants';
import { useAppDispatch } from '@/hooks/redux/useAppDispatch';
import { trackLogin } from '@/lib/analytics';
import { refreshFCMToken } from '@/lib/fcm-helpers';
import { isSubscriptionActiveOrTrial } from '@/lib/functions/_helpers.lib';
import { saveInLocalStorage, setCookieClient } from '@/lib/functions/storage.lib';
import { setLoginData } from '@/redux-toolkit/slices/userSlice';
import { userLoginData } from '@/typescript/types/common.type';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import { destroyCookie } from 'nookies';
import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';

export default function SsoCallback() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const hasExecutedRef = useRef(false);

  useEffect(() => {
    if (!router.isReady || hasExecutedRef.current) return;
    hasExecutedRef.current = true;

    const completeSsoLogin = async () => {
      const code = (typeof router.query.code === 'string' && router.query.code) || '';
      // Older servers still put the token in the address; the code flow never does.
      let token =
        (typeof router.query.token === 'string' && router.query.token) ||
        (typeof router.query.access_token === 'string' && router.query.access_token) ||
        '';
      const refreshToken =
        (typeof router.query.refresh_token === 'string' && router.query.refresh_token) ||
        (typeof router.query.refreshToken === 'string' && router.query.refreshToken) ||
        '';
      const error =
        (typeof router.query.error_description === 'string' && router.query.error_description) ||
        (typeof router.query.error === 'string' && router.query.error) ||
        '';

      // Take the code / token out of the address bar and the browser history straight away,
      // before anything else on the page can read or record the address.
      window.history.replaceState(window.history.state, '', '/sso/callback/');

      if (error) {
        toast.error(error || 'SSO authentication failed.');
        router.replace('/auth/login/?type=organization');
        return;
      }

      if (!token && code) {
        try {
          const exchanged = await exchangeSsoCodeApi(code);
          token = exchanged?.data?.token || '';
        } catch {
          token = '';
        }
        if (!token) {
          toast.error('This sign-in link has expired. Please sign in again.');
          router.replace('/auth/login/?type=organization');
          return;
        }
      }

      if (!token) {
        toast.error('SSO authentication failed. Please try again.');
        router.replace('/auth/login/?type=organization');
        return;
      }

      destroyCookie(null, storageKeys.cookies.onBoardToken, { path: '/' });
      setCookieClient(storageKeys.cookies.jwtToken, token);
      setCookieClient(storageKeys.cookies.userRole, 'user');
      saveInLocalStorage('SpeakWide-enterprise-user', 'true');

      if (refreshToken) {
        setCookieClient(storageKeys.cookies.refreshToken, refreshToken);
      }

      try {
        const profile = await userProfileApi();
        const userData = profile.data;
        const isEnterpriseUser = true;

        dispatch(
          setLoginData({
            ...userData,
            isEnterpriseUser,
            token,
          } as unknown as userLoginData)
        );

        if (!isEnterpriseUser && !isSubscriptionActiveOrTrial(userData.subscriptionDetails)) {
          destroyCookie(null, storageKeys.cookies.jwtToken, { path: '/' });
          setCookieClient(storageKeys.cookies.onBoardToken, token);
          router.replace('/user/payment/pricing/');
          return;
        }

        destroyCookie(null, storageKeys.cookies.onBoardToken, { path: '/' });
        setCookieClient(storageKeys.cookies.jwtToken, token);
        refreshFCMToken();
        toast.success('Login successful.');
        trackLogin('client', 'active', 'sso');
        router.replace('/user/dashboard/');
      } catch {
        destroyCookie(null, storageKeys.cookies.jwtToken, { path: '/' });
        destroyCookie(null, storageKeys.cookies.onBoardToken, { path: '/' });
        toast.error('Unable to complete SSO login. Please try again.');
        router.replace('/auth/login/?type=organization');
      }
    };

    completeSsoLogin();
  }, [dispatch, router]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        gap: 2,
      }}
    >
      <CircularProgress />
      <Typography variant='body1' color='text.secondary'>
        Completing SSO login...
      </Typography>
    </Box>
  );
}
