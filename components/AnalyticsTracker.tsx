import { handleLinkClick, initAnalytics, trackNavigation } from '@/lib/analytics';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

/** Mounted once in _app: starts GA4, reports page views, listens for link clicks. */
export default function AnalyticsTracker() {
  const { events } = useRouter();

  useEffect(() => {
    initAnalytics();
    events.on('routeChangeComplete', trackNavigation);
    // Capture phase, so it runs before the link navigates away
    document.addEventListener('click', handleLinkClick, true);

    return () => {
      events.off('routeChangeComplete', trackNavigation);
      document.removeEventListener('click', handleLinkClick, true);
    };
  }, [events]);

  return null;
}
