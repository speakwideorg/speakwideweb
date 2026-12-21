import { NextRequest, NextResponse } from 'next/server';
import { storageKeys } from './config/constants';

/**
 * Same-origin redirect that does not leak the upstream host.
 *
 * NextResponse.redirect(new URL(path, request.url)) uses the Host header
 * Next sees. Behind nginx that is the internal address (localhost:14384)
 * when the proxy does not forward the public Host, so the Location points
 * at the visitor's own localhost. Build the absolute URL (Next middleware
 * rejects relative Location headers) from, in order:
 *   1. X-Forwarded-Host / X-Forwarded-Proto, when present and public
 *   2. the same-site Referer host (covers in-app clicks such as the
 *      sidebar when the proxy forwards neither Host nor X-Forwarded-Host)
 *   3. the request host itself (direct/local development)
 * Destinations and status codes are exactly as before, so the trailing-
 * slash normalization and the 301 article/insights SEO redirects are
 * unchanged — only the host other than a leaked internal one is fixed.
 */
function firstHeaderValue(value: string | null): string | null {
  return value ? (value.split(',')[0] ?? value).trim().toLowerCase() : null;
}

function publicHostFrom(value: string | null): string | null {
  if (!value) return null;
  if (!/^[a-z0-9.-]+(:\d{1,5})?$/.test(value)) return null;
  const hostname = value.split(':')[0] ?? '';
  const isInternal =
    hostname === 'localhost' ||
    hostname === '::1' ||
    hostname === '0.0.0.0' ||
    hostname.startsWith('127.') ||
    hostname.endsWith('.local') ||
    !hostname.includes('.');
  return isInternal ? null : value;
}

function sameOriginRedirect(request: NextRequest, destination: string, status: number = 307) {
  const forwardedProto = firstHeaderValue(request.headers.get('x-forwarded-proto'));
  let proto =
    forwardedProto === 'http' || forwardedProto === 'https'
      ? forwardedProto
      : request.nextUrl.protocol.replace(':', '');

  let host =
    publicHostFrom(firstHeaderValue(request.headers.get('x-forwarded-host'))) ??
    publicHostFrom(request.nextUrl.host);

  if (!host) {
    const referer = request.headers.get('referer');
    try {
      const refererUrl = referer ? new URL(referer) : null;
      const refererHost = refererUrl?.host ?? null;
      // Only trust a same-site referer, never an external/crawler referer.
      if (
        refererHost &&
        (refererHost === 'speakwide.com' || refererHost.endsWith('.speakwide.com'))
      ) {
        host = refererHost;
        if (!forwardedProto && refererUrl) proto = refererUrl.protocol.replace(':', '');
      }
    } catch {
      // No usable referer; fall through to the request host below.
    }
  }

  host ??= request.nextUrl.host;
  if ((proto === 'https' && host.endsWith(':443')) || (proto === 'http' && host.endsWith(':80'))) {
    host = host.slice(0, host.lastIndexOf(':'));
  }

  return NextResponse.redirect(new URL(destination, `${proto}://${host}`), status);
}

export function middleware(request: NextRequest) {
  const jwtToken = request.cookies.get(storageKeys.cookies.jwtToken)?.value;
  const onboardToken = request.cookies.get(storageKeys.cookies.onBoardToken)?.value;

  const isLoggedIn = Boolean(jwtToken);
  const isOnboard = Boolean(onboardToken) && !isLoggedIn;
  const isUser = request.cookies.get(storageKeys.cookies.userRole)?.value === 'user';

  // Get the pathname from the request
  const { pathname } = request.nextUrl;

  // 1. Articles redirects -> /insights/ (1 hop)
  if (pathname === '/articles' || pathname === '/articles/') {
    return sameOriginRedirect(request, '/insights/', 301);
  }

  if (pathname.startsWith('/articles/')) {
    const rawSlug = pathname.slice('/articles/'.length).replace(/\/$/, '');
    const cleanSlug = rawSlug ? rawSlug.replace(/^\d{4}-\d{2}-\d{2}-/, '') : '';
    const destination = cleanSlug ? `/insights/${cleanSlug}/` : '/insights/';
    return sameOriginRedirect(request, destination, 301);
  }

  // 2. Date-prefixed insights redirects -> /insights/cleanSlug/ (1 hop)
  if (/^\/insights\/\d{4}-\d{2}-\d{2}-/.test(pathname)) {
    const rawSlug = pathname.slice('/insights/'.length).replace(/\/$/, '');
    const cleanSlug = rawSlug.replace(/^\d{4}-\d{2}-\d{2}-/, '');
    const destination = cleanSlug ? `/insights/${cleanSlug}/` : '/insights/';
    return sameOriginRedirect(request, destination, 301);
  }

  // 3. Universal Trailing Slash Normalization for all page routes
  // Exclude _next, api, and files with extensions (e.g. sitemap.xml, images, CSS)
  if (
    !pathname.endsWith('/') &&
    !pathname.startsWith('/_next') &&
    !pathname.startsWith('/api') &&
    !/\.[a-zA-Z0-9]+$/.test(pathname)
  ) {
    return sameOriginRedirect(request, `${pathname}/${request.nextUrl.search}`, 301);
  }

  // 3. Check protected routes
  const isProtectedRoute = pathname.startsWith('/interpreter') || pathname.startsWith('/user');

  if (isLoggedIn || isOnboard) {
    if (isUser) {
      if (pathname.startsWith('/auth') || pathname.startsWith('/interpreter')) {
        return sameOriginRedirect(request, '/user/dashboard/');
      }
      if (isLoggedIn && pathname.includes('/onboard/')) {
        return sameOriginRedirect(request, '/user/dashboard/');
      }
      if (isOnboard && pathname.includes('/dashboard')) {
        return sameOriginRedirect(request, '/logout/');
      }
    } else {
      if (pathname.startsWith('/auth') || pathname.startsWith('/user')) {
        return sameOriginRedirect(request, '/interpreter/dashboard/');
      }
      if (isLoggedIn && pathname.includes('/onboard/')) {
        return sameOriginRedirect(request, '/interpreter/dashboard/');
      }
      if (isOnboard && pathname.includes('/dashboard')) {
        return sameOriginRedirect(request, '/logout/');
      }
    }
  } else if (isProtectedRoute) {
    const loginType = pathname.startsWith('/interpreter') ? 'interpreter' : 'organization';
    return sameOriginRedirect(request, `/auth/login/?type=${loginType}`);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for static files and internal Next.js paths
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
