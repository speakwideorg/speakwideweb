import type { TCaptchaEvent } from '@/components/Captcha/CaptchaCheckbox';
import { logCaptcha, TCaptchaDebugEvent } from '@/lib/functions/recaptchaDebug.lib';
import { useEffect, useRef, useState } from 'react';
import {
  TCaptchaVersion,
  getRecaptchaV3Token,
  isCaptchaChallenge,
  retryAfterSeconds,
} from '@/lib/functions/recaptcha.lib';

type TPhase =
  'idle' | 'checking' | 'submitting' | 'awaiting-checkbox' | 'cooldown' | 'completed' | 'error';

let nextAttemptId = 0;

export function useRegistrationCaptcha<P, R>(options: {
  action: 'user_signup' | 'interpreter_signup';
  submit: (payload: P, token: string, version: TCaptchaVersion) => Promise<R>;
  onSuccess: (response: R, payload: P) => void;
}) {
  const [phase, setPhase] = useState<TPhase>('idle');
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [revision, setRevision] = useState(0);
  const pending = useRef<P | null>(null);
  const generation = useRef(0);
  const logAttemptId = useRef(0);
  const activeVersion = useRef<TCaptchaVersion>('v3');
  const busy = useRef(false);
  const completed = useRef(false);
  const callbacks = useRef(options);
  callbacks.current = options;
  const log = (
    version: TCaptchaVersion,
    event: TCaptchaDebugEvent,
    metadata: {
      outcome?: 'accepted' | 'rejected' | 'unknown';
      httpStatus?: number;
      code?: 'RECAPTCHA_V2_REQUIRED' | 'CAPTCHA_VERIFICATION_FAILED';
    } = {}
  ) =>
    logCaptcha({
      role: callbacks.current.action === 'user_signup' ? 'organization' : 'interpreter',
      attemptId: logAttemptId.current,
      version,
      event,
      ...metadata,
    });

  useEffect(
    () => () => {
      generation.current++;
      pending.current = null;
    },
    []
  );
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => {
      setCooldown(value => Math.max(0, value - 1));
      if (cooldown === 1) {
        setPhase('awaiting-checkbox');
        setMessage('Complete the check to finish registration.');
        setRevision(value => value + 1);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const request = async (token: string, version: TCaptchaVersion, attempt: number) => {
    if (pending.current === null || attempt !== generation.current) return;
    activeVersion.current = version;
    log(version, 'submitted');
    setPhase('submitting');
    const payload = pending.current;
    let responseData: R;
    try {
      responseData = await callbacks.current.submit(payload, token, version);
    } catch (error) {
      if (attempt !== generation.current) return;
      if (isCaptchaChallenge(error)) {
        log(version, 'rejected', {
          outcome: 'rejected',
          httpStatus: 403,
          code: 'RECAPTCHA_V2_REQUIRED',
        });
        log('v2', 'requested');
        activeVersion.current = 'v2';
        setChallengeOpen(true);
        setPhase('awaiting-checkbox');
        setMessage('');
      } else {
        const response = (
          error as {
            response?: {
              status?: number;
              headers?: Record<string, unknown>;
              data?: { message?: string };
            };
          }
        )?.response;
        if (response?.status === 429) {
          log(version, 'rate_limited', { outcome: 'unknown', httpStatus: 429 });
          log('v2', 'requested');
          activeVersion.current = 'v2';
          setCooldown(retryAfterSeconds(response.headers?.['retry-after']));
          setChallengeOpen(true);
          setPhase('cooldown');
          setMessage(
            'Please wait before finishing registration. Your details are saved on this screen.'
          );
        } else if (
          version === 'v2' &&
          response?.status === 403 &&
          response.data?.message === "We couldn't verify that you're human. Please try again."
        ) {
          log('v2', 'rejected', {
            outcome: 'rejected',
            httpStatus: 403,
            code: 'CAPTCHA_VERIFICATION_FAILED',
          });
          setPhase('awaiting-checkbox');
          setMessage(response.data.message);
        } else {
          log(version, response ? 'registration_failed' : 'network_failed', {
            outcome: 'unknown',
            httpStatus: response?.status,
          });
          pending.current = null;
          setChallengeOpen(false);
          setPhase('error');
        }
      }
      return;
    } finally {
      if (attempt === generation.current) {
        busy.current = false;
        setRevision(value => value + 1);
      }
    }
    if (attempt !== generation.current) return;
    const status = (responseData as { status?: number } | null)?.status;
    log(version, 'accepted', {
      outcome: 'accepted',
      httpStatus: typeof status === 'number' ? status : undefined,
    });
    completed.current = true;
    pending.current = null;
    setPhase('completed');
    setChallengeOpen(false);
    callbacks.current.onSuccess(responseData, payload);
  };

  const begin = async (payload: P) => {
    if (busy.current || completed.current || challengeOpen || cooldown > 0) return;
    const attempt = ++generation.current;
    logAttemptId.current = ++nextAttemptId;
    activeVersion.current = 'v3';
    pending.current = payload;
    busy.current = true;
    setMessage('');
    setPhase('checking');
    const token = await getRecaptchaV3Token(callbacks.current.action, event => {
      if (attempt === generation.current) log('v3', event);
    });
    if (attempt !== generation.current) return;
    if (!token) {
      log('v2', 'requested');
      activeVersion.current = 'v2';
      busy.current = false;
      setChallengeOpen(true);
      setPhase('awaiting-checkbox');
      return;
    }
    await request(token, 'v3', attempt);
  };

  const solve = (token: string) => {
    if (
      !token ||
      busy.current ||
      cooldown > 0 ||
      phase !== 'awaiting-checkbox' ||
      pending.current === null
    )
      return;
    busy.current = true;
    log('v2', 'token_generated');
    void request(token, 'v2', generation.current);
  };
  const cancel = () => {
    if (busy.current) return;
    log(activeVersion.current, 'cancelled');
    generation.current++;
    pending.current = null;
    setChallengeOpen(false);
    setMessage('');
    setPhase('idle');
    // Keep any rate-limit cooldown in force after dismissal.
  };

  const widgetEvent = (event: TCaptchaEvent) => {
    if (pending.current === null || !challengeOpen) return;
    if (event.type === 'ready') log('v2', 'widget_ready');
    if (event.type === 'expired') log('v2', 'expired');
    if (event.type === 'error') log('v2', 'widget_failed');
  };

  return {
    widgetEvent,
    phase,
    begin,
    solve,
    cancel,
    challengeOpen,
    message,
    cooldown,
    revision,
    busy: phase === 'checking' || phase === 'submitting',
    blocked: challengeOpen || cooldown > 0 || phase === 'completed',
  };
}
