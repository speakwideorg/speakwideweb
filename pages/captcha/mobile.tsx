import Head from 'next/head';
import { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import CaptchaCheckbox, { TCaptchaEvent } from '@/components/Captcha/CaptchaCheckbox';

// Public, registration-data-free bridge page. Native code validates the page URL
// and attemptId before accepting a token. Google verification stays in the backend.
export default function MobileCaptchaPage() {
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('attemptId');
    setAttemptId(id && /^[a-zA-Z0-9_-]{1,128}$/.test(id) ? id : '');
    const reset = () => {
      if (document.visibilityState === 'visible') setRevision(value => value + 1);
    };
    document.addEventListener('visibilitychange', reset);
    return () => document.removeEventListener('visibilitychange', reset);
  }, []);
  const send = (event: TCaptchaEvent) => {
    if (!attemptId) return;
    window.ReactNativeWebView?.postMessage(JSON.stringify({ ...event, version: 1, attemptId }));
    if (event.type === 'expired') setNotice('The check expired. Please complete it again.');
    if (event.type === 'solved') setNotice('Check complete. Finishing registration…');
  };
  return (
    <>
      <Head>
        <title>Registration verification | Speakwide</title>
        <meta name='robots' content='noindex,nofollow' />
      </Head>
      <Box component='main' sx={{ p: 2, minHeight: '100svh', bgcolor: 'white', color: 'black' }}>
        <Typography component='h1' variant='h6' sx={{ mb: 2 }}>
          Complete this quick check to finish registration.
        </Typography>
        {attemptId === '' && (
          <Typography role='alert'>Please reopen verification from the app.</Typography>
        )}
        {!!attemptId && <CaptchaCheckbox key={revision} onEvent={send} />}
        <Typography role='status' sx={{ mt: 2 }}>
          {notice}
        </Typography>
      </Box>
    </>
  );
}
