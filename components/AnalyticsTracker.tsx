import { handleLinkClick, initAnalytics, initClarity, trackNavigation } from '@/lib/analytics';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

/** Mounted once in _app: starts GA4 and Clarity, reports page views, listens for link clicks. */
export default function AnalyticsTracker() {
  const { events } = useRouter();

  useEffect(() => {
    initAnalytics();
    initClarity();
    events.on('routeChangeComplete', trackNavigation);
    // Not on the SSO callback page: Clarity starts on the next page instead
    events.on('routeChangeComplete', initClarity);
    // Capture phase, so it runs before the link navigates away
    document.addEventListener('click', handleLinkClick, true);

    return () => {
      events.off('routeChangeComplete', trackNavigation);
      events.off('routeChangeComplete', initClarity);
      document.removeEventListener('click', handleLinkClick, true);
    };
  }, [events]);

  return null;
}
