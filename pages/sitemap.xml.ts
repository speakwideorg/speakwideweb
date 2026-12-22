import { sitemapStaticPages, siteUrl } from '@/config/constants';
import { listArticleSummaries } from '@/lib/githubArticles';
import { GetServerSideProps } from 'next';

function buildUrl(loc: string, priority: string, changefreq: string, lastmod?: string) {
  const formattedLoc = loc.endsWith('/') ? loc : `${loc}/`;
  return `  <url>
    <loc>${siteUrl}${formattedLoc}</loc>
    ${lastmod ? `<lastmod>${lastmod}</lastmod>\n    ` : ''}<changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

function generateSitemap(urls: string[]) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;
}

/** Frontmatter date as YYYY-MM-DD, or undefined if it isn't a valid date. */
function toLastmod(date: string): string | undefined {
  return /^\d{4}-\d{2}-\d{2}/.test(date) && !Number.isNaN(Date.parse(date))
    ? date.slice(0, 10)
    : undefined;
}

function Sitemap() {
  return null;
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const articles = await listArticleSummaries();
  const newest = articles.map(a => toLastmod(a.date)).find(Boolean);

  // Static pages: only the home and Insights pages change with new articles.
  // Others get no lastmod rather than a date that isn't true.
  const urls = sitemapStaticPages.map(page =>
    buildUrl(
      page.url,
      page.priority,
      page.changefreq,
      page.url === '/' || page.url === '/insights/' ? newest : undefined
    )
  );

  // Articles: lastmod is the article's own date
  for (const article of articles) {
    urls.push(buildUrl(`/insights/${article.slug}/`, '0.8', 'monthly', toLastmod(article.date)));
  }

  res.setHeader('Content-Type', 'application/xml');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate');
  res.write(generateSitemap(urls));
  res.end();

  return { props: {} };
};

export default Sitemap;
