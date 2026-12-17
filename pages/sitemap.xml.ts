import { sitemapStaticPages, siteUrl } from '@/config/constants';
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
    const apiRes = await fetch(
      'https://api.github.com/repos/mgenece/speakwideweb/contents/articles',
      { headers: { Accept: 'application/vnd.github.v3+json' } }
    );
    if (!apiRes.ok) return remoteUrls;
    const files: Array<{ name: string }> = await apiRes.json();
    for (const file of files) {
      if (!file.name.endsWith('.md') && !file.name.endsWith('.mdx')) continue;
      const slug = file.name.replace(/\.mdx?$/i, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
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
