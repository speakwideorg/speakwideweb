/**
 * Server-side helpers for loading Insights articles from GitHub.
 *
 * Every Insights page, article page and the sitemap used to call the GitHub API
 * on every request, unauthenticated. GitHub allows 60 unauthenticated API calls
 * per hour per IP, so under modest traffic the Insights list came back empty and
 * article pages returned 404. These helpers:
 *   - cache responses in memory for 10 minutes,
 *   - share one in-flight request between concurrent callers,
 *   - keep serving the last good copy if GitHub fails or rate-limits us,
 *   - send a token when GITHUB_TOKEN is set (5,000 calls/hour instead of 60).
 *
 * Server-only: never import this from client components (it reads GITHUB_TOKEN).
 */

const articlesRepo = process.env.ARTICLES_REPO || 'speakwideorg/speakwideweb';
const articlesBranch = process.env.ARTICLES_BRANCH || 'main';
const cacheTtlMs = 10 * 60 * 1000;

export interface IArticleFile {
  name: string;
  download_url: string;
}

interface ICacheEntry {
  value: unknown;
  expiresAt: number;
}

const cache = new Map<string, ICacheEntry>();
const inFlight = new Map<string, Promise<unknown>>();

function githubHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json',
    'User-Agent': 'speakwide-web',
    ...extra,
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

/**
 * Returns the cached value while it is fresh. Otherwise loads it once, even if
 * several requests arrive together. If loading fails and an older copy exists,
 * the older copy is returned instead of the error.
 */
async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const entry = cache.get(key);
  if (entry && entry.expiresAt > Date.now()) return entry.value as T;

  const pending = inFlight.get(key);
  if (pending) return pending as Promise<T>;

  const request = load()
    .then(value => {
      cache.set(key, { value, expiresAt: Date.now() + cacheTtlMs });
      return value;
    })
    .catch(error => {
      if (entry) return entry.value as T;
      throw error;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, request);
  return request;
}

/** Lists the .md / .mdx files in the articles folder. Throws if GitHub can't be reached. */
export function listArticleFiles(): Promise<IArticleFile[]> {
  return cached('article-list', async () => {
    const res = await fetch(
      `https://api.github.com/repos/${articlesRepo}/contents/articles?ref=${articlesBranch}`,
      { headers: githubHeaders() }
    );
    if (!res.ok) throw new Error(`GitHub article list failed: ${res.status}`);
    const files: Array<{ name: string; download_url: string | null }> = await res.json();
    return files.filter((f): f is IArticleFile => /\.mdx?$/i.test(f.name) && !!f.download_url);
  });
}

/** Fetches one article's raw markdown. Throws if it can't be loaded. */
export function fetchArticleMarkdown(file: IArticleFile): Promise<string> {
  return cached(`article-raw:${file.name}`, async () => {
    const res = await fetch(file.download_url, { headers: githubHeaders() });
    if (!res.ok) throw new Error(`GitHub article download failed: ${res.status}`);
    return res.text();
  });
}

/** Renders markdown to HTML with GitHub's renderer. Throws if rendering fails. */
export function renderArticleHtml(cacheKey: string, markdown: string): Promise<string> {
  return cached(`article-html:${cacheKey}`, async () => {
    const res = await fetch('https://api.github.com/markdown', {
      method: 'POST',
      headers: githubHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ text: markdown, mode: 'gfm' }),
    });
    if (!res.ok) throw new Error(`GitHub markdown render failed: ${res.status}`);
    return res.text();
  });
}

/** "2026-04-08-some-title.md" -> "some-title" */
export function articleFileToSlug(filename: string): string {
  return filename.replace(/\.mdx?$/i, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
}

function unquote(value: string): string {
  const match = value.match(/^(["'])([\s\S]*)\1$/);
  return match ? (match[2] ?? '') : value;
}

/**
 * Splits simple "key: value" frontmatter from the body. Surrounding quotes are
 * removed, so `title: "Arabic Interpretation"` no longer shows the quote marks.
 */
export function parseArticle(content: string): {
  frontmatter: Record<string, string>;
  body: string;
} {
  const normalized = content.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { frontmatter: {}, body: normalized };
  const frontmatter: Record<string, string> = {};
  match[1]?.split('\n').forEach(line => {
    const colonIdx = line.indexOf(':');
    if (colonIdx > -1) {
      frontmatter[line.slice(0, colonIdx).trim()] = unquote(line.slice(colonIdx + 1).trim());
    }
  });
  return { frontmatter, body: match[2] ?? '' };
}

export interface IArticleSummary {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  category: string;
}

/**
 * Title, date, excerpt and category of every article, newest first. An article
 * that can't be loaded is skipped. Returns an empty list if GitHub is
 * unreachable and nothing is cached.
 */
export async function listArticleSummaries(): Promise<IArticleSummary[]> {
  const bySlug = new Map<string, IArticleSummary>();

  try {
    const files = await listArticleFiles();
    await Promise.all(
      files.map(async file => {
        const slug = articleFileToSlug(file.name);
        if (bySlug.has(slug)) return;
        try {
          const { frontmatter: fm } = parseArticle(await fetchArticleMarkdown(file));
          bySlug.set(slug, {
            slug,
            title: fm.title ?? '',
            date: fm.date ?? '',
            excerpt: fm.excerpt ?? '',
            category: fm.category ?? 'Industry',
          });
        } catch {
          // Skip an article that can't be loaded rather than failing the whole list
        }
      })
    );
  } catch {
    // GitHub unreachable and nothing cached yet
  }

  return Array.from(bySlug.values()).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}
