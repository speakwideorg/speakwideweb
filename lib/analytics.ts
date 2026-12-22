/**
 * Google Analytics 4 helpers. GA is loaded in pages/_document.tsx; these do
 * nothing if it is blocked or not loaded. Never pass personal data (names,
 * emails, phone numbers) as event parameters.
 */

type TGtag = (command: 'event', name: string, params?: Record<string, unknown>) => void;

export function trackEvent(name: string, params: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;
  const gtag = (window as unknown as { gtag?: TGtag }).gtag;
  if (typeof gtag === 'function') gtag('event', name, params);
}

/**
 * One document-level click listener that reports:
 *   - phone_call_click: any tel: link
 *   - sign_up_click: any link to /auth/sign-up/
 * so every existing and future button is covered without editing each one.
 * Returns a cleanup function.
 */
export function trackConversionClicks(): () => void {
  const onClick = (event: MouseEvent) => {
    const target = event.target as Element | null;
    const link = target?.closest?.('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') ?? '';
    const pagePath = window.location.pathname;

    if (href.startsWith('tel:')) {
      trackEvent('phone_call_click', { page_path: pagePath });
    } else if (/\/auth\/sign-up\/?(\?|$)/.test(href)) {
      const type = new URL(href, window.location.origin).searchParams.get('type') ?? 'unspecified';
      trackEvent('sign_up_click', {
        page_path: pagePath,
        account_type: type,
        link_text: (link.textContent ?? '').trim().slice(0, 60),
      });
    }
  };

  document.addEventListener('click', onClick, { capture: true });
  return () => document.removeEventListener('click', onClick, { capture: true });
}
