export type TCaptchaDebugEvent =
  | 'token_generation_started'
  | 'token_generated'
  | 'token_generation_failed'
  | 'token_generation_timed_out'
  | 'submitted'
  | 'accepted'
  | 'rejected'
  | 'requested'
  | 'widget_ready'
  | 'expired'
  | 'widget_failed'
  | 'cancelled'
  | 'rate_limited'
  | 'registration_failed'
  | 'network_failed';

type TCaptchaDebugEntry = {
  role: 'organization' | 'interpreter';
  attemptId: number;
  version: 'v3' | 'v2';
  event: TCaptchaDebugEvent;
  outcome?: 'accepted' | 'rejected' | 'unknown';
  httpStatus?: number;
  code?: 'RECAPTCHA_V2_REQUIRED' | 'CAPTCHA_VERIFICATION_FAILED';
};

/** Browser-only, opt-in diagnostics. Never pass payloads, tokens or error objects. */
export function logCaptcha(entry: TCaptchaDebugEntry) {
  if (typeof window === 'undefined' || process.env.NEXT_PUBLIC_RECAPTCHA_DEBUG !== 'true') return;
  // Bind through globalThis so Next's production removeConsole transform retains
  // this dedicated opt-in logger without retaining other application console calls.
  const write = globalThis.console.info.bind(globalThis.console);
  try {
    write('[reCAPTCHA]', {
      role: entry.role,
      attemptId: entry.attemptId,
      version: entry.version,
      event: entry.event,
      outcome: entry.outcome,
      httpStatus: entry.httpStatus,
      code: entry.code,
    });
  } catch {
    // Diagnostics must never interrupt registration.
  }
}
