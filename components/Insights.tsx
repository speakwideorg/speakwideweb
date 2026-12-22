'use client';

import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import type { IArticleSummary } from '@/lib/githubArticles';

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

function getCategory(article: IArticleSummary): TCategory {
  if (article.category) {
    const norm = article.category.trim().toLowerCase();
    if (norm in CategoryColors) {
      return norm as TCategory;
    }
    if (norm === 'health care' || norm === 'health') return 'healthcare';
    if (norm === 'medicine') return 'medical';
  }
  return guessCategory(article.slug, article.title);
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

function InsightCard({ article }: { article: IArticleSummary }) {
  const catKey = getCategory(article);
  const colors = CategoryColors[catKey] ?? CategoryColors.default;
  const img = ImageMap[catKey] ?? ImageMap.default;
  const rawCat = article.category?.trim();
  const catLabel = rawCat
    ? rawCat.charAt(0).toUpperCase() + rawCat.slice(1)
    : catKey.charAt(0).toUpperCase() + catKey.slice(1);
  const excerpt = article.excerpt || 'Read the full article on the Speakwide Insights hub.';
  const url = `/insights/${article.slug}/`;
  const dateStr = formatDate(article.date);
  const displayTitle = article.title || article.slug.replace(/-/g, ' ');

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

export default function Insights({ articles }: { articles: IArticleSummary[] }) {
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

        {articles.length > 0 ? (
          <div className='sw-insights-grid'>
            {articles.map(a => (
              <InsightCard key={a.slug} article={a} />
            ))}
          </div>
        ) : (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
            Read our latest articles on the <Link href='/insights/'>Insights page</Link>.
          </p>
        )}

        <div className='sw-insights-cta'>
          <Link
            href='/insights/'
            className='sw-btn-outline-nav'
            style={{ fontSize: 15, padding: '12px 32px', marginRight: 12 }}
          >
            View All Insights →
          </Link>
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
