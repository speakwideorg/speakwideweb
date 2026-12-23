import { sitemapStaticPages, siteUrl } from '@/config/constants';
import { articleFileToSlug, listArticleFiles } from '@/lib/githubArticles';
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

function Sitemap() {
  return null;
}

async function fetchRemoteArticleUrls(today: string, addedSlugs: Set<string>): Promise<string[]> {
  const remoteUrls: string[] = [];
  try {
    const files = await listArticleFiles();
    for (const file of files) {
      const slug = articleFileToSlug(file.name);
      if (addedSlugs.has(slug)) continue;
      addedSlugs.add(slug);
      remoteUrls.push(buildUrl(`/insights/${slug}/`, '0.8', 'monthly', today));
    }
  } catch {
    // GitHub API fallback
  }
  return remoteUrls;
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const today = new Date().toISOString().slice(0, 10);
  const urls: string[] = [];
  const addedSlugs = new Set<string>();

  // Static pages
  for (const page of sitemapStaticPages) {
    urls.push(buildUrl(page.url, page.priority, page.changefreq, today));
  }

  // Remote insights from GitHub API mapped to /insights/[slug]/
  const remoteUrls = await fetchRemoteArticleUrls(today, addedSlugs);
  urls.push(...remoteUrls);

  const sitemap = generateSitemap(urls);

  res.setHeader('Content-Type', 'application/xml');
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate');
  res.write(sitemap);
  res.end();

  return { props: {} };
};

export default Sitemap;
