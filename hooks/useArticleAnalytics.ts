import { rememberArticle, trackEvent } from '@/lib/analytics';
import { RefObject, useEffect } from 'react';

const scrollMarks = [25, 50, 75, 100];
const engagedSeconds = 30;
const engagedScroll = 50;
const remountWindow = 10_000;

// Outside the component, so it survives React rebuilding the page during load
let lastView = { slug: '', at: 0 };

/**
 * Article view, scroll depth, and "engaged" (30 seconds with the tab visible and at
 * least half of the article scrolled). Each is sent once per article view.
 */
export function useArticleAnalytics(
  slug: string,
  category: string,
  bodyRef: RefObject<HTMLElement | null>
) {
  useEffect(() => {
    const params = { article_slug: slug, article_category: category.toLowerCase() };
    const reached = new Set<number>();
    let visibleSeconds = 0;
    let engaged = false;

    const viewTimer = setTimeout(() => {
      const isRemount = lastView.slug === slug && Date.now() - lastView.at < remountWindow;
      if (isRemount) return;
      lastView = { slug, at: Date.now() };
      rememberArticle(slug);
      trackEvent('article_viewed', params);
    }, 0);

    const checkEngaged = () => {
      if (engaged || visibleSeconds < engagedSeconds || !reached.has(engagedScroll)) return;
      engaged = true;
      trackEvent('article_engaged', params);
    };

    const onScroll = () => {
      const box = bodyRef.current?.getBoundingClientRect();
      if (!box?.height) return;
      const percent = ((window.innerHeight - box.top) / box.height) * 100;
      scrollMarks.forEach(mark => {
        // 1px tolerance: fractional layout can stop just short of the end
        if (percent + 100 / box.height < mark || reached.has(mark)) return;
        reached.add(mark);
        trackEvent('article_scroll_depth', { ...params, percent_scrolled: mark });
      });
      checkEngaged();
    };

    const clock = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      visibleSeconds += 1;
      checkEngaged();
    }, 1000);

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(viewTimer);
      clearInterval(clock);
      window.removeEventListener('scroll', onScroll);
    };
  }, [slug, category, bodyRef]);
}
