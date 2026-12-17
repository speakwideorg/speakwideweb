import { NextRequest, NextResponse } from 'next/server';
import { storageKeys } from './config/constants';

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
    return NextResponse.redirect(new URL('/insights/', request.url), 301);
  }

  if (pathname.startsWith('/articles/')) {
    const rawSlug = pathname.slice('/articles/'.length).replace(/\/$/, '');
    const cleanSlug = rawSlug ? rawSlug.replace(/^\d{4}-\d{2}-\d{2}-/, '') : '';
    const destination = cleanSlug ? `/insights/${cleanSlug}/` : '/insights/';
    return NextResponse.redirect(new URL(destination, request.url), 301);
  }

  // 2. Date-prefixed insights redirects -> /insights/cleanSlug/ (1 hop)
  if (/^\/insights\/\d{4}-\d{2}-\d{2}-/.test(pathname)) {
    const rawSlug = pathname.slice('/insights/'.length).replace(/\/$/, '');
    const cleanSlug = rawSlug.replace(/^\d{4}-\d{2}-\d{2}-/, '');
    const destination = cleanSlug ? `/insights/${cleanSlug}/` : '/insights/';
    return NextResponse.redirect(new URL(destination, request.url), 301);
  }

  // 3. Universal Trailing Slash Normalization for all page routes
  // Exclude _next, api, and files with extensions (e.g. sitemap.xml, images, CSS)
  if (
    !pathname.endsWith('/') &&
    !pathname.startsWith('/_next') &&
    !pathname.startsWith('/api') &&
    !/\.[a-zA-Z0-9]+$/.test(pathname)
  ) {
    return NextResponse.redirect(
      new URL(`${pathname}/${request.nextUrl.search}`, request.url),
      301
    );
  }

  // 3. Check protected routes
  const isProtectedRoute = pathname.startsWith('/interpreter') || pathname.startsWith('/user');

  if (isLoggedIn || isOnboard) {
    if (isUser) {
      if (pathname.startsWith('/auth') || pathname.startsWith('/interpreter')) {
        return NextResponse.redirect(new URL('/user/dashboard/', request.url));
      }
      if (isLoggedIn && pathname.includes('/onboard/')) {
        return NextResponse.redirect(new URL('/user/dashboard/', request.url));
      }
      if (isOnboard && pathname.includes('/dashboard')) {
        return NextResponse.redirect(new URL('/logout/', request.url));
      }
    } else {
      if (pathname.startsWith('/auth') || pathname.startsWith('/user')) {
        return NextResponse.redirect(new URL('/interpreter/dashboard/', request.url));
      }
      if (isLoggedIn && pathname.includes('/onboard/')) {
        return NextResponse.redirect(new URL('/interpreter/dashboard/', request.url));
      }
      if (isOnboard && pathname.includes('/dashboard')) {
        return NextResponse.redirect(new URL('/logout/', request.url));
      }
    }
  } else if (isProtectedRoute) {
    const loginType = pathname.startsWith('/interpreter') ? 'interpreter' : 'organization';
    return NextResponse.redirect(new URL(`/auth/login/?type=${loginType}`, request.url));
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
