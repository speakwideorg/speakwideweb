export type TCaptchaVersion = 'v3' | 'v2';
type TWidgetOptions = {
  sitekey: string;
  size?: 'invisible' | 'normal' | 'compact';
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: () => void;
};

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      render: (container: HTMLElement, options: TWidgetOptions) => number;
      execute: (widgetId: number, options: { action: string }) => Promise<string>;
      reset: (widgetId: number) => void;
    };
    ReactNativeWebView?: { postMessage: (message: string) => void };
  }
}

let loader: Promise<NonNullable<Window['grecaptcha']>> | undefined;
const scriptId = 'speakwide-recaptcha';

export function withCaptchaTimeout<T>(promise: Promise<T>, milliseconds = 10000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const error = new Error('Verification took too long. Please try again.');
      error.name = 'CaptchaTimeoutError';
      reject(error);
    }, milliseconds);
    promise.then(
      value => {
        clearTimeout(timer);
        resolve(value);
      },
      error => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

export function loadRecaptcha() {
  if (typeof window === 'undefined')
    return Promise.reject(new Error('Verification requires a browser.'));
  if (!loader) {
    loader = withCaptchaTimeout(
      new Promise<NonNullable<Window['grecaptcha']>>((resolve, reject) => {
        const ready = () => {
          if (!window.grecaptcha) {
            reject(new Error('Verification failed to load.'));
            return;
          }
          window.grecaptcha.ready(() => resolve(window.grecaptcha!));
        };
        if (window.grecaptcha?.render) {
          ready();
          return;
        }
        let script = document.getElementById(scriptId) as HTMLScriptElement | null;
        if (!script) {
          script = document.createElement('script');
          script.id = scriptId;
          script.src = 'https://www.google.com/recaptcha/api.js?render=explicit';
          script.async = true;
          script.defer = true;
          script.addEventListener('load', ready, { once: true });
          script.addEventListener(
            'error',
            () =>
              reject(new Error('Verification failed to load. Check your connection and retry.')),
            { once: true }
          );
          document.head.appendChild(script);
        } else {
          script.addEventListener('load', ready, { once: true });
          script.addEventListener(
            'error',
            () => reject(new Error('Verification failed to load.')),
            { once: true }
          );
        }
      })
    ).catch(error => {
      loader = undefined;
      document.getElementById(scriptId)?.remove();
      throw error;
    });
  }
  return loader;
}

export type TCaptchaTokenEvent =
  | 'token_generation_started'
  | 'token_generated'
  | 'token_generation_failed'
  | 'token_generation_timed_out';

export async function getRecaptchaV3Token(
  action: string,
  onEvent?: (event: TCaptchaTokenEvent) => void
): Promise<string | null> {
  onEvent?.('token_generation_started');
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  if (!siteKey || typeof window === 'undefined') {
    onEvent?.('token_generation_failed');
    return null;
  }
  const host = document.createElement('div');
  // An invisible widget still needs a mounted container for Google's badge.
  document.body.appendChild(host);
  let widget: number | undefined;
  let disposed = false;
  try {
    const token = await withCaptchaTimeout(
      (async () => {
        const api = await loadRecaptcha();
        if (disposed) return null;
        widget = api.render(host, { sitekey: siteKey, size: 'invisible' });
        return await api.execute(widget, { action });
      })()
    );
    onEvent?.(token ? 'token_generated' : 'token_generation_failed');
    return token;
  } catch (error) {
    onEvent?.(
      error instanceof Error && error.name === 'CaptchaTimeoutError'
        ? 'token_generation_timed_out'
        : 'token_generation_failed'
    );
    return null;
  } finally {
    disposed = true;
    if (widget !== undefined) {
      try {
        window.grecaptcha?.reset(widget);
      } catch {
        /* already disposed */
      }
    }
    host.remove();
  }
}

export function isCaptchaChallenge(error: unknown): boolean {
  const response = (error as { response?: { status?: number; data?: { code?: string } } })
    ?.response;
  return response?.status === 403 && response.data?.code === 'RECAPTCHA_V2_REQUIRED';
}

export function retryAfterSeconds(value: unknown): number {
  const seconds = Number(value);
  if (typeof value === 'string' && value.trim() && Number.isFinite(seconds))
    return Math.max(1, Math.ceil(seconds));
  const date = typeof value === 'string' ? Date.parse(value) : NaN;
  return Number.isFinite(date) ? Math.max(1, Math.ceil((date - Date.now()) / 1000)) : 60;
}
