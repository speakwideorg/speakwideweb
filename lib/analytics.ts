/**
 * Google Analytics 4 — the only place that talks to gtag.
 *
 * Rules this module enforces:
 *   - Conversion events are sent by calling code after the API confirmed success,
 *     never from a submit click.
 *   - URLs are rebuilt from an allowlist of query parameters before they reach
 *     Google. Login tokens, Stripe client secrets, Persona and record IDs appear in
 *     some of our URLs and must not leave the browser.
 *   - Event parameters go through an allowlist too. Never add names, emails, phone
 *     numbers, addresses, free text, case or medical details, or record IDs.
 *   - Analytics can never break the page: everything here swallows its own errors.
 */
import { storageKeys } from '@/config/constants';
import { getCookie } from '@/lib/functions/storage.lib';

export const gaMeasurementId = 'G-ZMGPKCG72S';
const productionHosts = ['speakwide.com', 'www.speakwide.com'];

export type TAnalyticsEvent =
  | 'client_registration_completed'
  | 'interpreter_registration_completed'
  | 'interpreter_application_submitted'
  | 'login_success'
  | 'interpreter_request_submitted'
  | 'booking_completed'
  | 'business_inquiry_submitted'
  | 'article_viewed'
  | 'article_engaged'
  | 'article_scroll_depth'
  | 'article_cta_clicked'
  | 'related_article_clicked'
  | 'resource_downloaded'
  | 'contact_clicked'
  | 'app_download_clicked'
  // Partner referral page events that existed before this module
  | 'referral_page_view'
  | 'referral_form_started'
  | 'referral_submitted'
  // GA4 recommended events, sent next to ours. Do NOT mark these as key events:
  // the matching custom event is the key event, and marking both counts twice.
  | 'sign_up'
  | 'login'
  | 'generate_lead';

const allowedParams = [
  'user_type',
  'service_type',
  // Not `language`: that name overwrites the visitor's browser language in GA4
  'interpretation_language',
  'industry',
  'article_slug',
  'target_slug',
  'article_category',
  'cta_location',
  'cta_type',
  'registration_source',
  'referral_source',
  'inquiry_type',
  'account_state',
  'confirmation_source',
  'contact_method',
  'app_store',
  'app_name',
  'file_type',
  'percent_scrolled',
  'method',
] as const;

export type TAnalyticsParams = Partial<
  Record<(typeof allowedParams)[number], string | number | undefined>
>;

type TGtag = (...args: unknown[]) => void;
interface IAnalyticsWindow {
  dataLayer?: unknown[];
  gtag?: TGtag;
  __swAnalyticsReady?: boolean;
}

const analyticsWindow = () => window as unknown as IAnalyticsWindow;

/* -------------------------------------------------------------------------- */
/*                                    URLs                                    */
/* -------------------------------------------------------------------------- */

const allowedQueryKeys = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'utm_id',
  'gclid',
  'gbraid',
  'wbraid',
  'dclid',
  'source',
  'type',
];

/** Keeps the path and allowlisted parameters only. Values that look personal are dropped. */
export function cleanUrl(raw: string): string {
  if (!raw) return '';
  try {
    const url = new URL(raw);
    const query = new URLSearchParams();
    allowedQueryKeys.forEach(key => {
      const value = url.searchParams.get(key);
      if (value && value.length <= 200 && !/@|%40/.test(value)) query.set(key, value);
    });
    // Dispute pages carry a record ID in the path
    let path = url.pathname.replace(/\/[a-f0-9]{24}(?=\/|$)/gi, '/id');
    // In-app links omit the trailing slash; without this one page reports as two
    if (!path.endsWith('/') && !/\.[a-z0-9]+$/i.test(path)) path += '/';
    const search = query.toString();
    return `${url.origin}${path}${search ? `?${search}` : ''}`;
  } catch {
    return '';
  }
}

/* -------------------------------------------------------------------------- */
/*                               Site structure                               */
/* -------------------------------------------------------------------------- */

export type TSiteSection =
  | 'marketing'
  | 'insights'
  | 'client_portal'
  | 'interpreter_portal'
  | 'registration_onboarding'
  | 'booking'
  | 'login';

/** Tells public visitors apart from people using their dashboards. */
export function describePage(pathname: string): {
  site_section: TSiteSection;
  page_category: string;
} {
  const path = `${pathname.toLowerCase().replace(/\/+$/, '')}/`;
  const is = (prefix: string) => path.startsWith(prefix);

  if (is('/insights/') || is('/articles/')) {
    return {
      site_section: 'insights',
      page_category: path === '/insights/' ? 'insights_index' : 'article',
    };
  }
  if (is('/user/dashboard/request-session/')) {
    return { site_section: 'booking', page_category: 'interpreter_request' };
  }
  if (is('/user/onboard/') || is('/interpreter/onboard/')) {
    return { site_section: 'registration_onboarding', page_category: 'onboarding' };
  }
  if (is('/user/payment/') || is('/interpreter/payment/')) {
    return { site_section: 'registration_onboarding', page_category: 'plan_and_payment' };
  }
  if (is('/user/')) {
    return { site_section: 'client_portal', page_category: portalPage(path) };
  }
  if (is('/interpreter/')) {
    return { site_section: 'interpreter_portal', page_category: portalPage(path) };
  }
  if (is('/auth/sign-up/')) {
    return { site_section: 'registration_onboarding', page_category: 'sign_up' };
  }
  if (is('/auth/verify-otp/') || is('/auth/verify-otp-phone/')) {
    return { site_section: 'registration_onboarding', page_category: 'verification' };
  }
  if (is('/auth/') || is('/sso/') || is('/logout/')) {
    return { site_section: 'login', page_category: 'login' };
  }
  if (path === '/') return { site_section: 'marketing', page_category: 'home' };
  if (is('/referral/')) return { site_section: 'marketing', page_category: 'inquiry' };
  if (['/privacy/', '/terms/', '/sms-consent/', '/subscription-tc/'].includes(path)) {
    return { site_section: 'marketing', page_category: 'legal' };
  }
  return { site_section: 'marketing', page_category: 'other' };
}

function portalPage(path: string): string {
  const page = path.split('/')[3];
  return page ? page.replace(/-/g, '_') : 'dashboard_home';
}

export type TUserType = 'client' | 'interpreter' | 'visitor';

export function currentUserType(): TUserType {
  const signedIn =
    getCookie(storageKeys.cookies.jwtToken) || getCookie(storageKeys.cookies.onBoardToken);
  if (!signedIn) return 'visitor';
  return getCookie(storageKeys.cookies.userRole) === 'user' ? 'client' : 'interpreter';
}

/* -------------------------------------------------------------------------- */
/*                                  Sending                                   */
/* -------------------------------------------------------------------------- */

function isEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  // Staging and local builds stay out of the production property unless asked for
  return (
    productionHosts.includes(window.location.hostname) ||
    process.env.NEXT_PUBLIC_GA_DEBUG === 'true'
  );
}

let currentPage = '';

/* -------------------------------------------------------------------------- */
/*                              Microsoft Clarity                             */
/* -------------------------------------------------------------------------- */

const clarityProjectId = 'wj83etb125';
/** Pages whose address can carry a sign-in code or token: no outside script may load there. */
const sensitivePaths = /^\/(auth\/)?sso\/callback(\/|$)/i;

interface IClarityWindow {
  clarity?: { (...args: unknown[]): void; q?: unknown[] };
  __swClarityReady?: boolean;
}

/**
 * Starts Clarity once, on the production site only, and never on the SSO callback page
 * (Clarity records the page address). Safe to call on every page change: on the callback
 * page it waits, and Clarity starts on the next page, whose address is clean.
 */
export function initClarity(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    if (!productionHosts.includes(window.location.hostname)) return false;
    if (sensitivePaths.test(window.location.pathname)) return false;
    const w = window as unknown as IClarityWindow;
    if (w.__swClarityReady) return true;
    w.__swClarityReady = true;
    // Clarity's standard stub: calls made before the script loads wait in `q`
    const queue: unknown[] = [];
    w.clarity =
      w.clarity || Object.assign((...args: unknown[]) => void queue.push(args), { q: queue });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${clarityProjectId}`;
    document.head.appendChild(script);
    return true;
  } catch {
    return false;
  }
}

/** Starts GA4 once. Safe to call from anywhere, any number of times. */
export function initAnalytics(): boolean {
  if (!isEnabled()) return false;
  const w = analyticsWindow();
  if (w.__swAnalyticsReady) return true;
  w.__swAnalyticsReady = true;

  const dataLayer = (w.dataLayer = w.dataLayer || []);
  w.gtag = function gtag() {
    // gtag.js requires the real `arguments` object, not an array
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };

  currentPage = cleanUrl(window.location.href);
  w.gtag('js', new Date());
  w.gtag('set', { page_location: currentPage, page_referrer: cleanUrl(document.referrer) });
  w.gtag('set', 'user_properties', { user_type: currentUserType() });
  w.gtag('config', gaMeasurementId, {
    send_page_view: false,
    ...(process.env.NEXT_PUBLIC_GA_DEBUG === 'true' ? { debug_mode: true } : {}),
  });
  sendPageView();

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`;
  document.head.appendChild(script);
  return true;
}

function sendPageView() {
  analyticsWindow().gtag?.('event', 'page_view', describePage(new URL(currentPage).pathname));
}

/**
 * Call after in-app navigation. Page views are sent from here, with clean URLs, so
 * "Page changes based on browser history events" must stay OFF in GA4 (Admin > Data
 * streams > Enhanced measurement > Page views > Advanced). That option sends the raw
 * URL, tokens included, and would count every page twice.
 */
export function trackNavigation(): void {
  try {
    if (!initAnalytics()) return;
    const next = cleanUrl(window.location.href);
    // Only a parameter we never report changed, e.g. a drawer opened over the same page
    if (next === currentPage) return;
    const w = analyticsWindow();
    w.gtag?.('set', { page_location: next, page_referrer: currentPage });
    w.gtag?.('set', 'user_properties', { user_type: currentUserType() });
    currentPage = next;
    sendPageView();
  } catch {
    // Analytics must never affect navigation
  }
}

export function trackEvent(event: TAnalyticsEvent, params: TAnalyticsParams = {}): void {
  try {
    if (!initAnalytics()) return;
    const safe: Record<string, string | number> = {};
    allowedParams.forEach(key => {
      const value = params[key];
      if (value === undefined || value === '') return;
      if (typeof value === 'string' && /@|\d{7,}/.test(value)) return;
      safe[key] = typeof value === 'string' ? value.slice(0, 100) : value;
    });
    analyticsWindow().gtag?.('event', event, {
      ...safe,
      ...describePage(window.location.pathname),
    });
  } catch {
    // Analytics must never affect the action being tracked
  }
}

/* -------------------------------------------------------------------------- */
/*                                Attribution                                 */
/* -------------------------------------------------------------------------- */

// Kept for the browser session only: which article and which button came before a
// registration or an inquiry.
const articleKey = 'sw-analytics-article';
const ctaKey = 'sw-analytics-cta';

function remember(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Storage can be blocked; attribution is then simply missing
  }
}

function recall(key: string): string | undefined {
  try {
    return sessionStorage.getItem(key) || undefined;
  } catch {
    return undefined;
  }
}

export const rememberArticle = (slug: string) => remember(articleKey, slug);
export const rememberCta = (location: string) => remember(ctaKey, location);

function attribution(): TAnalyticsParams {
  return { article_slug: recall(articleKey), cta_location: recall(ctaKey) };
}

/* -------------------------------------------------------------------------- */
/*                                Conversions                                 */
/* -------------------------------------------------------------------------- */

export function trackRegistration(userType: 'client' | 'interpreter', invited = false): void {
  const from = attribution();
  const params: TAnalyticsParams = {
    ...from,
    user_type: userType,
    registration_source: invited
      ? 'invitation'
      : from.article_slug
        ? 'insights_article'
        : 'website',
  };
  trackEvent(
    userType === 'client' ? 'client_registration_completed' : 'interpreter_registration_completed',
    params
  );
  trackEvent('sign_up', { ...params, method: 'email' });
}

/** `onboarding` = signed in, but still has setup steps left before the dashboard. */
export function trackLogin(
  userType: 'client' | 'interpreter',
  accountState: 'active' | 'onboarding',
  method: 'password' | 'sso' = 'password'
): void {
  const params: TAnalyticsParams = { user_type: userType, account_state: accountState, method };
  trackEvent('login_success', params);
  trackEvent('login', params);
}

export function trackBusinessInquiry(params: TAnalyticsParams): void {
  const all = { ...attribution(), ...params };
  trackEvent('business_inquiry_submitted', all);
  trackEvent('generate_lead', all);
}

export function serviceTypeFrom(format?: string): string | undefined {
  const value = format?.toLowerCase();
  if (!value) return undefined;
  if (/on[\s-]?site|in[\s-]?person/.test(value)) return 'on-site';
  if (/video|virtual|vri/.test(value)) return 'VRI';
  if (/phone|audio|opi|call/.test(value)) return 'OPI';
  return 'other';
}

/** Broad sector only. The session's subject matter is never sent. */
export function industryFrom(sessionType?: string): string | undefined {
  const value = sessionType?.toLowerCase();
  if (!value) return undefined;
  if (/medic|health/.test(value)) return 'healthcare';
  if (/legal|court|immigra/.test(value)) return 'legal';
  if (/business|general/.test(value)) return 'business';
  return 'other';
}

/** English is on almost every request, so report the other language. */
export function languageFrom(one?: string, two?: string): string | undefined {
  const isEnglish = (label?: string) => /^english\b/i.test((label || '').trim());
  return isEnglish(one) ? two || one : one || two;
}

let stagedRequest: TAnalyticsParams | null = null;

/** The request exists but is unpaid, so interpreters cannot see it yet. */
export function stageInterpreterRequest(params: TAnalyticsParams): void {
  stagedRequest = params;
}

/** Payment went through: the staged request is now live. Sends at most once. */
export function trackStagedInterpreterRequest(): void {
  if (!stagedRequest) return;
  trackEvent('interpreter_request_submitted', stagedRequest);
  stagedRequest = null;
}

const confirmedBookings = new Set<string>();

/** The ID only prevents double counting in this tab. It is not sent. */
export function trackBookingConfirmed(sessionId: string, params: TAnalyticsParams): void {
  if (confirmedBookings.has(sessionId)) return;
  confirmedBookings.add(sessionId);
  trackEvent('booking_completed', { ...params, confirmation_source: 'interpreter_web' });
}

/* -------------------------------------------------------------------------- */
/*                                Link clicks                                 */
/* -------------------------------------------------------------------------- */

function ctaLocationOf(link: Element): string {
  if (link.closest('[data-article-slug]')) return 'article';
  if (link.closest('nav')) return 'navbar';
  if (link.closest('footer')) return 'footer';
  return link.closest('section[id]')?.id || link.closest('section')?.classList[0] || 'page';
}

function articleCtaType(url: URL): string | undefined {
  const path = url.pathname.toLowerCase();
  if (/demo|calendly/.test(url.hostname + path)) return 'book_demo';
  if (path.startsWith('/referral')) return 'request_interpreter';
  if (path.startsWith('/auth/sign-up')) return 'registration';
  if (path.startsWith('/user/dashboard/request-session')) return 'request_interpreter';
  if (url.protocol === 'tel:' || url.protocol === 'mailto:') return 'contact';
  if (productionHosts.includes(url.hostname) || url.hostname === window.location.hostname) {
    // "Back to Insights" is navigation, not a call to action
    return path === '/' && url.hash !== '#insights' ? 'homepage' : undefined;
  }
  return undefined;
}

/** One listener for every link, so new pages and articles are covered automatically. */
export function handleLinkClick(event: MouseEvent): void {
  try {
    const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!link) return;
    const url = new URL(link.href, window.location.href);
    const location = ctaLocationOf(link);

    if (url.protocol === 'tel:' || url.protocol === 'mailto:') {
      trackEvent('contact_clicked', {
        contact_method: url.protocol === 'tel:' ? 'phone' : 'email',
        cta_location: location,
      });
    }

    if (url.hostname === 'apps.apple.com' || url.hostname === 'play.google.com') {
      trackEvent('app_download_clicked', {
        app_store: url.hostname === 'apps.apple.com' ? 'app_store' : 'google_play',
        app_name: /interpreter/i.test(url.href) ? 'interpreter' : 'client',
        cta_location: location,
      });
    }

    const { site_section: section } = describePage(window.location.pathname);
    const file = /\.(pdf|docx?|xlsx?|pptx?|csv|zip)$/i.exec(url.pathname);
    // Public resources only. Invoices and session files in the portals are private.
    if (file?.[1] && (section === 'marketing' || section === 'insights')) {
      trackEvent('resource_downloaded', {
        file_type: file[1].toLowerCase(),
        cta_location: location,
      });
    }

    if (/^\/(auth\/sign-up|referral)/.test(url.pathname)) rememberCta(location);

    const slug = link.closest('[data-article-slug]')?.getAttribute('data-article-slug');
    if (!slug) return;
    const related = /^\/insights\/([^/]+)/.exec(url.pathname)?.[1];
    if (related) {
      if (related !== slug) {
        trackEvent('related_article_clicked', { article_slug: slug, target_slug: related });
      }
      return;
    }
    const ctaType = articleCtaType(url);
    if (ctaType) {
      trackEvent('article_cta_clicked', {
        article_slug: slug,
        cta_type: ctaType,
        cta_location: 'article',
      });
    }
  } catch {
    // Analytics must never affect the click
  }
}
