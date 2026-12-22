'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';

interface IArticle {
  name: string;
  html_url: string;
  title?: string;
  excerpt?: string;
  description?: string;
  date?: string;
  category?: string;
}

const REPO = 'speakwideorg/speakwideweb';
const PATHS = ['articles', 'insights', 'content/articles', 'posts'];

const CategoryColors = {
  compliance: { bg: '#E8F3FF', fg: '#007BFF' },
  legal: { bg: '#F3EEFF', fg: '#7C4DFF' },
  medical: { bg: '#E8FFF3', fg: '#00A86B' },
  healthcare: { bg: '#E8FFF3', fg: '#00A86B' },
  business: { bg: '#FFF8E8', fg: '#E07A00' },
  industry: { bg: '#FFE8EE', fg: '#D63B6A' },
  default: { bg: '#E8F3FF', fg: '#007BFF' },
} as const;

type TCategory = keyof typeof CategoryColors;

const ImageMap: Record<TCategory, string> = {
  compliance: '/compliance.png',
  legal: '/compliance.png',
  medical: '/medical.png',
  healthcare: '/medical.png',
  business: '/industry.png',
  industry: '/industry.png',
  default: '/compliance.png',
};

const PlaceholderArticles: IArticle[] = [
  {
    name: 'compliance-guide',
    html_url: '#insights',
    title: 'Language Access Compliance: What Every Business Needs to Know',
    excerpt:
      'Title VI, HIPAA LEP provisions, and Executive Order 13166 — a practical guide to staying compliant when serving limited English proficient clients.',
  },
  {
    name: 'vri-vs-opi',
    html_url: '#insights',
    title: 'VRI vs OPI: Choosing the Right Remote Interpretation Format',
    excerpt:
      'Video Remote Interpreting and Over-the-Phone Interpreting each serve distinct use cases. We break down when to use which — and how to document both.',
  },
  {
    name: 'healthcare-outcomes',
    html_url: '#insights',
    title: 'How Certified Interpreters Are Changing Healthcare Outcomes',
    excerpt:
      'Studies show professional interpreters dramatically reduce medical errors for LEP patients. Here is what the data says and what it means for your practice.',
  },
];

function guessCategory(name: string, title = ''): TCategory {
  const text = (name + ' ' + title).toLowerCase();
  if (text.includes('compli') || text.includes('hipaa') || text.includes('title vi'))
    return 'compliance';
  if (text.includes('legal') || text.includes('court') || text.includes('immigr')) return 'legal';
  if (text.includes('health')) return 'healthcare';
  if (text.includes('medic') || text.includes('fqhc')) return 'medical';
  if (text.includes('business') || text.includes('workplace') || text.includes('osha'))
    return 'business';
  return 'industry';
}

function getCategory(article: IArticle): TCategory {
  if (article.category) {
    const norm = article.category.trim().toLowerCase();
    if (norm in CategoryColors) {
      return norm as TCategory;
    }
    if (norm === 'health care' || norm === 'health') return 'healthcare';
    if (norm === 'medicine') return 'medical';
  }
  return guessCategory(article.name, article.title);
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    });
  } catch {
    return dateStr;
  }
}

function parseMarkdownMeta(text: string): Partial<IArticle> {
  const fm: Partial<IArticle> = {};
  const meta: Record<string, string> = {};
  const fmMatch = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const raw = fmMatch?.[1];
  if (raw) {
    raw.split(/\r?\n/).forEach(line => {
      const [key, ...rest] = line.split(':');
      if (!key || rest.length === 0) return;
      const value = rest
        .join(':')
        .trim()
        .replace(/^["']|["']$/g, '');
      if (!value) return;
      meta[key.trim().toLowerCase()] = value;
    });
  }
  if (meta.title) fm.title = meta.title;
  if (meta.excerpt) fm.excerpt = meta.excerpt;
  if (meta.description) fm.description = meta.description;
  if (meta.date) fm.date = meta.date;
  if (meta.category) fm.category = meta.category;
  if (!fm.date && meta.published) fm.date = meta.published;

  if (!fm.title) {
    const h1 = text.match(/^#+\s+(.+)/m);
    if (h1?.[1]) fm.title = h1[1].trim();
  }
  if (!fm.excerpt && !fm.description) {
    const stripped = text
      .replace(/^---[\s\S]*?---/, '')
      .replace(/^#+.+$/m, '')
      .trim();
    const firstPara = stripped.split(/\n\n+/)[0]?.trim();
    if (firstPara) {
      const para = firstPara.replace(/[#*_`]/g, '').trim();
      if (para) fm.excerpt = para.length > 200 ? para.slice(0, 197) + '…' : para;
    }
  }
  return fm;
}

function fileNameToSlug(filename: string): string {
  return filename.replace(/\.mdx?$/i, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
}

function InsightCard({ article }: { article: IArticle }) {
  const catKey = getCategory(article);
  const colors = CategoryColors[catKey] ?? CategoryColors.default;
  const img = ImageMap[catKey] ?? ImageMap.default;
  const rawCat = article.category?.trim();
  const catLabel = rawCat
    ? rawCat.charAt(0).toUpperCase() + rawCat.slice(1)
    : catKey.charAt(0).toUpperCase() + catKey.slice(1);
  const excerpt =
    article.excerpt ||
    article.description ||
    'Read the full article on the Speakwide Insights hub.';
  const url = `/insights/${fileNameToSlug(article.name)}/`;
  const dateStr = formatDate(article.date);
  const displayTitle = article.title || article.name.replace(/[-_]/g, ' ').replace(/\.mdx?$/i, '');

  return (
    <div className='sw-insight-card' style={{ '--cat-color': colors.fg } as React.CSSProperties}>
      <div className='sw-insight-card-img'>
        <Image src={img} alt={catLabel} fill style={{ objectFit: 'cover' }} />
      </div>
      <div className='sw-insight-body'>
        <div className='sw-insight-meta'>
          <span className='sw-insight-tag' style={{ background: colors.bg, color: colors.fg }}>
            {catLabel}
          </span>
          {dateStr && <span className='sw-insight-date'>{dateStr}</span>}
        </div>
        <div className='sw-insight-title'>{displayTitle}</div>
        <p className='sw-insight-excerpt'>{excerpt}</p>
        <Link href={url} className='sw-insight-read-more'>
          Read Article →
        </Link>
      </div>
    </div>
  );
}

export default function Insights() {
  const [articles, setArticles] = useState<IArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        let files = null;

        for (const path of PATHS) {
          const res = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, {
            headers: { Accept: 'application/vnd.github.v3+json' },
          });
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length) {
              files = data;
              break;
            }
          }
        }

        if (!files) {
          setArticles(PlaceholderArticles);
          setLoading(false);
          return;
        }

        const mdFiles = files
          .filter(
            (f: { type: string; name: string }) => f.type === 'file' && /\.mdx?$/i.test(f.name)
          )
          .sort((a: { name: string }, b: { name: string }) => b.name.localeCompare(a.name))
          .slice(0, 6);

        if (!mdFiles.length) {
          setArticles(PlaceholderArticles);
          setLoading(false);
          return;
        }

        const fetched: IArticle[] = await Promise.all(
          mdFiles.map(async (file: { name: string; html_url: string; url: string }) => {
            try {
              const res = await fetch(file.url, {
                headers: { Accept: 'application/vnd.github.v3+json' },
              });
              if (!res.ok) return { name: file.name, html_url: file.html_url };
              const data = await res.json();
              const content =
                data.encoding === 'base64' ? atob(data.content.replace(/\n/g, '')) : data.content;
              const meta = content ? parseMarkdownMeta(content) : {};
              return { name: file.name, html_url: file.html_url, ...meta } as IArticle;
            } catch {
              return { name: file.name, html_url: file.html_url };
            }
          })
        );

        setArticles(fetched);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  return (
    <section className='sw-insights' id='insights'>
      <div className='sw-container'>
        <div className='sw-section-head center'>
          <div className='sw-section-label'>Industry Knowledge</div>
          <h2 className='sw-section-title'>
            Insights &amp; <span>Resources</span>
          </h2>
          <p className='sw-section-sub'>
            Monthly articles on language access compliance, interpreter best practices, and industry
            updates — written for the businesses and professionals we serve.
          </p>
        </div>

        {loading && (
          <div className='sw-insights-loading' style={{ gridColumn: '1/-1' }}>
            <div className='sw-spinner' />
            Loading latest insights…
          </div>
        )}

        {error && !loading && (
          <div
            style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: 'var(--text-muted)',
              fontSize: 14,
            }}
          >
            Unable to load articles at this time. Visit{' '}
            <Link href='https://speakwide.com' style={{ color: 'var(--blue)' }}>
              speakwide.com
            </Link>{' '}
            for the latest insights.
          </div>
        )}

        {!loading && !error && (
          <div className='sw-insights-grid'>
            {articles.map(a => (
              <InsightCard key={a.name} article={a} />
            ))}
          </div>
        )}

        <div className='sw-insights-cta'>
          <Link
            href='#subscribe'
            className='sw-btn-outline-nav'
            style={{ fontSize: 15, padding: '12px 32px' }}
          >
            Subscribe for Monthly Insights →
          </Link>
        </div>
      </div>
    </section>
  );
}
