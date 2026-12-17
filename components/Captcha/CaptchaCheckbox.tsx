import { useEffect, useRef, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { loadRecaptcha } from '@/lib/functions/recaptcha.lib';

export type TCaptchaEvent =
  | { type: 'ready' }
  | { type: 'solved'; token: string }
  | { type: 'expired' }
  | { type: 'error'; message: string };

export default function CaptchaCheckbox({
  onEvent,
  disabled = false,
}: {
  onEvent: (event: TCaptchaEvent) => void;
  disabled?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const callback = useRef(onEvent);
  callback.current = onEvent;
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let disposed = false;
    let widget: number | undefined;
    let used = false;
    const container = document.createElement('div');
    host.current?.appendChild(container);
    setLoading(true);
    setError('');
    const fail = (message: string) => {
      if (disposed) return;
      setLoading(false);
      setError(message);
      callback.current({ type: 'error', message });
    };
    const sitekey = process.env.NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY;
    if (!sitekey) {
      fail('Verification is not configured. Please contact support.');
    } else {
      void loadRecaptcha()
        .then(api => {
          if (disposed) return;
          widget = api.render(container, {
            sitekey,
            size: (host.current?.clientWidth || 0) >= 304 ? 'normal' : 'compact',
            callback: token => {
              if (disposed || used || disabledRef.current || !token) return;
              used = true;
              callback.current({ type: 'solved', token });
            },
            'expired-callback': () => {
              if (disposed) return;
              used = false;
              if (widget !== undefined) api.reset(widget);
              callback.current({ type: 'expired' });
            },
            'error-callback': () =>
              fail('Verification could not load. Check your connection and retry.'),
          });
          setLoading(false);
          callback.current({ type: 'ready' });
        })
        .catch(() => fail('Verification could not load. Check your connection and retry.'));
    }
    return () => {
      disposed = true;
      if (widget !== undefined) {
        try {
          window.grecaptcha?.reset(widget);
        } catch {
          /* already disposed */
        }
      }
      container.remove();
    };
  }, [retry]);

  return (
    <Box aria-busy={loading || disabled} sx={{ width: '100%', textAlign: 'center', minWidth: 0 }}>
      {loading && (
        <Box
          role='status'
          sx={{
            minHeight: 78,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1.5,
          }}
        >
          <CircularProgress size={22} aria-label='Loading verification' />
          <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
            Loading verification…
          </Typography>
        </Box>
      )}
      <Box
        ref={host}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          width: '100%',
          overflowX: 'auto',
          pointerEvents: disabled ? 'none' : 'auto',
          opacity: disabled ? 0.6 : 1,
        }}
      />
      {!!error && (
        <Box role='alert' sx={{ mt: 1, px: 2 }}>
          <Typography sx={{ fontSize: 13, lineHeight: 1.6 }}>{error}</Typography>
          <Button disabled={disabled} onClick={() => setRetry(value => value + 1)}>
            Retry verification
          </Button>
        </Box>
      )}
    </Box>
  );
}
