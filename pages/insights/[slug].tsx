import { siteUrl } from '@/config/constants';
import {
  articleFileToSlug,
  fetchArticleMarkdown,
  listArticleFiles,
  parseArticle,
  renderArticleHtml,
} from '@/lib/githubArticles';
import { useArticleAnalytics } from '@/hooks/useArticleAnalytics';
import Wrapper from '@/layout/wrapper/Wrapper';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Box, Chip, Container, Divider, Typography } from '@mui/material';
import { GetServerSideProps } from 'next';
import Head from 'next/head';
import NextLink from 'next/link';
import { useRef } from 'react';

interface IArticlePageProps {
  title: string;
  date: string;
  excerpt: string;
  category: string;
  contentHtml: string;
  slug: string;
}

const categoryColors: Record<string, string> = {
  compliance: '#1976d2',
  legal: '#7b1fa2',
  medical: '#388e3c',
  business: '#f57c00',
  industry: '#5B3FA5',
  healthcare: '#00a86b',
};

const defaultCategoryColor = '#5B3FA5';

// ─── JSON-LD helpers ──────────────────────────────────────────────────────────
function buildArticleSchema(title: string, excerpt: string, date: string, slug: string) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: excerpt,
    datePublished: date,
    url: `${siteUrl}/insights/${slug}/`,
    author: { '@type': 'Organization', name: 'Speakwide' },
    publisher: { '@type': 'Organization', name: 'Speakwide', url: siteUrl },
  });
}

function buildFaqSchema(contentHtml: string): string | null {
  let scopeHtml = contentHtml;
  const faqH2Regex =
    /<h2[^>]*>(?:(?!<\/h2>)[\s\S])*?(?:Frequently Asked Questions|FAQ)(?:(?!<\/h2>)[\s\S])*?<\/h2>/i;
  const match = contentHtml.match(faqH2Regex);

  if (match && match.index !== undefined) {
    const afterH2 = contentHtml.slice(match.index + match[0].length);
    const nextH2Idx = afterH2.search(/<h2[^>]*>/i);
    scopeHtml = nextH2Idx !== -1 ? afterH2.slice(0, nextH2Idx) : afterH2;
  }

  const questionMatches = [
    ...scopeHtml.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/gi),
  ];
  if (!questionMatches.length) return null;

  const validQuestions = questionMatches.filter(m => {
    const questionText = m[1]?.replace(/<[^>]+>/g, '').trim() ?? '';
    return questionText.endsWith('?');
  });

  if (!validQuestions.length) return null;

  const mainEntity = validQuestions.map(m => ({
    '@type': 'Question',
    name: m[1]?.replace(/<[^>]+>/g, '').trim() ?? '',
    acceptedAnswer: { '@type': 'Answer', text: m[2]?.replace(/<[^>]+>/g, '').trim() ?? '' },
  }));
  return JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity });
}

export default function ArticlePage({
  title,
  date,
  excerpt,
  category,
  contentHtml,
  slug,
}: IArticlePageProps) {
  const articleRef = useRef<HTMLElement>(null);
  useArticleAnalytics(slug, category, articleRef);

  const formattedDate = date
    ? new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      })
    : '';
  const canonicalUrl = `${siteUrl}/insights/${slug}/`;
  const articleSchema = buildArticleSchema(title, excerpt, date, slug);
  const faqSchema = buildFaqSchema(contentHtml);

  return (
    <Wrapper
      isFixedHeader
      title={`${title} | Speakwide Insights`}
      description={excerpt}
      canonical={canonicalUrl}
      url={canonicalUrl}
    >
      <Head>
        <meta property='og:title' content={title} />
        <meta property='og:description' content={excerpt} />
        <meta property='og:type' content='article' />
        <meta property='og:url' content={canonicalUrl} />
        <meta property='og:site_name' content='Speakwide' />
        <meta name='twitter:card' content='summary_large_image' />
        <meta name='twitter:title' content={title} />
        <meta name='twitter:description' content={excerpt} />
        <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: articleSchema }} />
        {faqSchema && (
          <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: faqSchema }} />
        )}
      </Head>
      <Container maxWidth='md'>
        <Box component='article' ref={articleRef} data-article-slug={slug} py={8}>
          {/* <Divider /> */}
          <NextLink
            href='/#insights'
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              color: '#5B3FA5',
              textDecoration: 'none',
              marginTop: 40,
              marginBottom: 32,
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            <ArrowBackIcon fontSize='small' /> Back to Insights
          </NextLink>
          <Chip
            label={category.toUpperCase()}
            size='small'
            sx={{
              display: 'block',
              width: 'fit-content',
              mb: 2,
              bgcolor: categoryColors[category] ?? defaultCategoryColor,
              color: 'white',
              fontWeight: 600,
              fontSize: '0.7rem',
            }}
          />
          <Typography
            variant='h3'
            component='h1'
            gutterBottom
            sx={{ lineHeight: 1.25, fontWeight: 700 }}
          >
            {title}
          </Typography>
          {formattedDate && (
            <Typography variant='body2' color='text.secondary' mb={1}>
              {formattedDate}
            </Typography>
          )}
          {excerpt && (
            <Typography variant='subtitle1' color='text.secondary' fontStyle='italic' mb={4}>
              {excerpt}
            </Typography>
          )}
          <Divider sx={{ mb: 4 }} />

          <Box
            dangerouslySetInnerHTML={{ __html: contentHtml }}
            sx={{
              '& h1': { display: 'none' },
              '& h2': { mt: 4, mb: 2, fontSize: '1.4rem', fontWeight: 700 },
              '& h3': { mt: 3, mb: 1.5, fontSize: '1.15rem', fontWeight: 600 },
              '& p': { mb: 2, lineHeight: 1.8 },
              '& ul, & ol': { mb: 2, pl: 3 },
              '& li': { mb: 0.5, lineHeight: 1.7 },
              '& strong': { fontWeight: 700 },
              '& a': { color: '#5B3FA5' },
              '& blockquote': {
                borderLeft: '4px solid #5B3FA5',
                pl: 2,
                ml: 0,
                color: 'text.secondary',
                fontStyle: 'italic',
              },
              '& table': { width: '100%', borderCollapse: 'collapse', mb: 3 },
              '& th, & td': {
                border: '1px solid',
                borderColor: 'divider',
                p: 1.5,
                textAlign: 'left',
              },
              '& th': { bgcolor: 'grey.100', fontWeight: 700 },
            }}
          />
          <Divider sx={{ mt: 6, mb: 3 }} />
          <NextLink
            href='/#insights'
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              color: '#5B3FA5',
              textDecoration: 'none',
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            <ArrowBackIcon fontSize='small' /> Back to Insights
          </NextLink>
        </Box>
      </Container>
    </Wrapper>
  );
}

// function fileNameToSlug(filename: string): string {
//   return filename.replace(/\.mdx?$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
// }

export const getServerSideProps: GetServerSideProps = async ({ params }) => {
  const rawSlug = params?.slug as string;
  const datePattern = /^\d{4}-\d{2}-\d{2}-/;

  // 1. If URL contains date prefix, 301 redirect to the clean slug
  if (datePattern.test(rawSlug)) {
    const cleanSlug = rawSlug.replace(datePattern, '');
    return {
      redirect: {
        destination: `/insights/${cleanSlug}/`,
        permanent: true, // 301 Redirect
      },
    };
  }

  const slug = rawSlug;

  // Load from GitHub (cached). If GitHub is unreachable and nothing is cached,
  // the error propagates and Next.js answers 500, a temporary error, rather than
  // 404, which would tell search engines the article no longer exists.
  const files = await listArticleFiles();
  const file = files.find(f => {
    const baseName = f.name.replace(/\.mdx?$/i, '');
    return baseName === slug || articleFileToSlug(f.name) === slug;
  });
  if (!file) return { notFound: true };

  const { frontmatter, body } = parseArticle(await fetchArticleMarkdown(file));
  let contentHtml: string;
  try {
    contentHtml = await renderArticleHtml(file.name, body);
  } catch {
    // Same fallback as before: show the article text unformatted
    contentHtml = `<pre>${body.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>`;
  }

  return {
    props: {
      title: frontmatter.title ?? '',
      date: frontmatter.date ?? '',
      excerpt: frontmatter.excerpt ?? '',
      category: frontmatter.category ?? 'Industry',
      contentHtml,
      slug,
    },
  };
};
