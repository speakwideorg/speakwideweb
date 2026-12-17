import { siteUrl } from '@/config/constants';
import Wrapper from '@/layout/wrapper/Wrapper';
import { Box, Container, Divider, Grid, Link as MuiLink, Stack, Typography } from '@mui/material';
import { GetServerSideProps } from 'next';
// import fs from 'fs';
// import matter from 'gray-matter';
// import { marked } from 'marked';
// import { GetStaticPaths, GetStaticProps } from 'next';
import Head from 'next/head';
import NextLink from 'next/link';
// import path from 'path';
import { IArticleMeta } from './index';

// ─── Brand tokens ─────────────────────────────────────────────────────────────
const navy = '#14124E';
const blue = '#007BFF';
const bluePale = '#E8F3FF';
const lavender = '#C3A3FF';
const lavenderPale = '#F3EEFF';
const offWhite = '#F8F9FE';
const textBody = '#3D3B6E';
const textMuted = '#8885B0';
const border = 'rgba(20,18,78,0.10)';
const shadowMd = '0 6px 28px rgba(20,18,78,0.12)';

// ─── Types ─────────────────────────────────────────────────────────────────────
interface IArticlePageProps {
  meta: IArticleMeta;
  contentHtml: string;
  related: IArticleMeta[];
  slug: string;
}

// ─── JSON-LD helpers ────────────────────────────────────────────────────────────
function buildArticleSchema(meta: IArticleMeta, slug: string) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: meta.title,
    description: meta.excerpt,
    datePublished: meta.date,
    url: `${siteUrl}/articles/${slug}/`,
    author: { '@type': 'Organization', name: meta.author },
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

// ─── Category color map ────────────────────────────────────────────────────────
const categoryColors: Record<string, { bg: string; color: string }> = {
  Legal: { bg: 'rgba(195,163,255,0.2)', color: lavender },
  Medical: { bg: 'rgba(0,123,255,0.2)', color: '#60aaff' },
  Business: { bg: 'rgba(74,222,128,0.15)', color: '#4ade80' },
  Compliance: { bg: 'rgba(251,191,36,0.15)', color: '#fbbf24' },
  Workplace: { bg: 'rgba(20,184,166,0.15)', color: '#2dd4bf' },
  Industry: { bg: 'rgba(236,72,153,0.15)', color: '#f472b6' },
  healthcare: { bg: 'rgba(0,168,107,0.15)', color: '#00a86b' },
  Healthcare: { bg: 'rgba(0,168,107,0.15)', color: '#00a86b' },
};

function getCategoryStyle(category: string) {
  return categoryColors[category] ?? { bg: bluePale, color: blue };
}

// ─── Related article card ──────────────────────────────────────────────────────
function RelatedCard({ article }: { article: IArticleMeta }) {
  const { bg, color } = getCategoryStyle(article.category);
  return (
    <MuiLink component={NextLink} href={`/articles/${article.slug}/`} underline='none'>
      <Box
        sx={{
          bgcolor: '#fff',
          border: `1px solid ${border}`,
          borderRadius: 3,
          p: '20px',
          height: '100%',
          transition: 'box-shadow 0.2s, transform 0.2s',
          cursor: 'pointer',
          '&:hover': { boxShadow: shadowMd, transform: 'translateY(-3px)' },
        }}
      >
        <Box
          sx={{
            display: 'inline-block',
            fontSize: 11,
            fontFamily: 'Raleway, sans-serif',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '1px',
            px: 1.25,
            py: 0.375,
            borderRadius: 50,
            mb: 1.25,
            bgcolor: bg,
            color,
          }}
        >
          {article.category}
        </Box>
        <Typography
          sx={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: 14,
            fontWeight: 700,
            color: '#0D0C2B',
            lineHeight: 1.3,
            mb: 1,
          }}
        >
          {article.title}
        </Typography>
        <Typography sx={{ fontSize: 12, color: textMuted }}>
          {new Date(article.date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </Typography>
      </Box>
    </MuiLink>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
function ArticlePage({ meta, contentHtml, related, slug }: IArticlePageProps) {
  const { bg, color } = getCategoryStyle(meta.category);
  const canonicalUrl = `${siteUrl}/articles/${slug}/`;
  const articleSchema = buildArticleSchema(meta, slug);
  const faqSchema = buildFaqSchema(contentHtml);

  return (
    <Wrapper
      isFixedHeader
      title={`${meta.title} | Speakwide Articles`}
      description={meta.excerpt}
      canonical={canonicalUrl}
      url={canonicalUrl}
    >
      <Head>
        <meta property='og:title' content={meta.title} />
        <meta property='og:description' content={meta.excerpt} />
        <meta property='og:type' content='article' />
        <meta property='og:url' content={canonicalUrl} />
        <meta property='og:site_name' content='Speakwide' />
        <meta name='twitter:card' content='summary_large_image' />
        <meta name='twitter:title' content={meta.title} />
        <meta name='twitter:description' content={meta.excerpt} />
        <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: articleSchema }} />
        {faqSchema && (
          <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: faqSchema }} />
        )}
      </Head>
      {/* Hero header */}
      <Box
        sx={{
          background: `linear-gradient(140deg,#0d0b38 0%,${navy} 45%,#1d1a6a 100%)`,
          py: { xs: 6, md: 9 },
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Container maxWidth='md' sx={{ position: 'relative', zIndex: 1 }}>
          {/* Breadcrumb */}
          <Stack direction='row' spacing={1} alignItems='center' mb={3}>
            <MuiLink
              component={NextLink}
              href='/articles/'
              underline='hover'
              sx={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', '&:hover': { color: lavender } }}
            >
              Articles
            </MuiLink>
            <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.30)' }}>›</Typography>
            <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.55)' }}>
              {meta.category}
            </Typography>
          </Stack>

          {/* Category tag */}
          <Box
            sx={{
              display: 'inline-block',
              fontFamily: 'Raleway, sans-serif',
              fontSize: 11,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              px: 1.5,
              py: 0.5,
              borderRadius: 50,
              mb: 2.5,
              bgcolor: bg,
              color,
            }}
          >
            {meta.category}
          </Box>

          {/* Title */}
          <Typography
            component='h1'
            sx={{
              fontFamily: 'Poppins, sans-serif',
              fontSize: { xs: 24, md: 40 },
              fontWeight: 800,
              color: '#fff',
              letterSpacing: '-1px',
              lineHeight: 1.1,
              mb: 2.5,
            }}
          >
            {meta.title}
          </Typography>

          {/* Meta row */}
          <Stack direction='row' spacing={2.5} alignItems='center' flexWrap='wrap'>
            <Stack direction='row' spacing={1} alignItems='center'>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  bgcolor: lavender,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'Poppins, sans-serif',
                  fontSize: 12,
                  fontWeight: 700,
                  color: navy,
                }}
              >
                {meta.author
                  .split(' ')
                  .map(w => w[0])
                  .join('')
                  .slice(0, 2)}
              </Box>
              <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.75)' }}>
                {meta.author}
              </Typography>
            </Stack>
            <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.40)' }}>·</Typography>
            <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.55)' }}>
              {new Date(meta.date).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </Typography>
            <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.40)' }}>·</Typography>
            <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.55)' }}>
              {meta.readTime}
            </Typography>
          </Stack>
        </Container>
      </Box>

      {/* Article body */}
      <Box sx={{ bgcolor: offWhite, py: 8 }}>
        <Container maxWidth='lg'>
          <Grid container spacing={6}>
            {/* Main content */}
            <Grid item xs={12} md={8}>
              <Box
                sx={{
                  bgcolor: '#fff',
                  border: `1px solid ${border}`,
                  borderRadius: 3,
                  p: { xs: '28px 24px', md: '48px 52px' },
                  '& h2': {
                    fontFamily: 'Poppins, sans-serif',
                    fontSize: 22,
                    fontWeight: 800,
                    color: '#0D0C2B',
                    letterSpacing: '-0.5px',
                    mt: 5,
                    mb: 2,
                  },
                  '& h3': {
                    fontFamily: 'Poppins, sans-serif',
                    fontSize: 17,
                    fontWeight: 700,
                    color: '#0D0C2B',
                    mt: 3.5,
                    mb: 1.5,
                  },
                  '& p': {
                    fontSize: 16,
                    color: textBody,
                    lineHeight: 1.8,
                    mb: 2,
                  },
                  '& ul, & ol': {
                    pl: 3,
                    mb: 2,
                  },
                  '& li': {
                    fontSize: 15,
                    color: textBody,
                    lineHeight: 1.75,
                    mb: 0.75,
                  },
                  '& strong': {
                    fontWeight: 700,
                    color: '#0D0C2B',
                  },
                  '& blockquote': {
                    borderLeft: `4px solid ${lavender}`,
                    pl: 3,
                    py: 1,
                    my: 3,
                    bgcolor: lavenderPale,
                    borderRadius: '0 8px 8px 0',
                    '& p': { mb: 0, fontStyle: 'italic', color: navy },
                  },
                  '& a': {
                    color: blue,
                    textDecoration: 'underline',
                  },
                  '& hr': {
                    border: 'none',
                    borderTop: `1px solid ${border}`,
                    my: 4,
                  },
                }}
                dangerouslySetInnerHTML={{ __html: contentHtml }}
              />

              {/* Tags / share strip */}
              <Box
                mt={4}
                sx={{
                  bgcolor: '#fff',
                  border: `1px solid ${border}`,
                  borderRadius: 3,
                  p: '20px 24px',
                }}
              >
                <Stack
                  direction='row'
                  justifyContent='space-between'
                  alignItems='center'
                  flexWrap='wrap'
                  gap={2}
                >
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <Typography sx={{ fontSize: 13, color: textMuted, mr: 0.5 }}>
                      Category:
                    </Typography>
                    <Box
                      sx={{
                        display: 'inline-block',
                        fontSize: 12,
                        fontFamily: 'Raleway, sans-serif',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        px: 1.5,
                        py: 0.375,
                        borderRadius: 50,
                        bgcolor: bg,
                        color,
                      }}
                    >
                      {meta.category}
                    </Box>
                  </Stack>
                  <MuiLink
                    component={NextLink}
                    href='/articles'
                    underline='hover'
                    sx={{ fontSize: 13, color: blue, fontWeight: 600 }}
                  >
                    ← Back to all articles
                  </MuiLink>
                </Stack>
              </Box>
            </Grid>

            {/* Sidebar */}
            <Grid item xs={12} md={4}>
              <Stack spacing={3} sx={{ position: { md: 'sticky' }, top: { md: 90 } }}>
                {/* CTA box */}
                <Box
                  sx={{
                    bgcolor: navy,
                    borderRadius: 3,
                    p: '28px 24px',
                    textAlign: 'center',
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: 'Poppins, sans-serif',
                      fontSize: 16,
                      fontWeight: 800,
                      color: '#fff',
                      mb: 1.25,
                      lineHeight: 1.25,
                    }}
                  >
                    Need a Certified Interpreter?
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 13,
                      color: 'rgba(255,255,255,0.60)',
                      lineHeight: 1.65,
                      mb: 2.5,
                    }}
                  >
                    Book a legal, medical, or business interpreter in under 60 seconds.
                    HIPAA-compliant. 200+ languages.
                  </Typography>
                  <MuiLink component={NextLink} href='https://speakwide.com' underline='none'>
                    <Box
                      component='button'
                      sx={{
                        width: '100%',
                        fontFamily: 'Raleway, sans-serif',
                        fontSize: 14,
                        fontWeight: 700,
                        color: navy,
                        bgcolor: lavender,
                        border: 'none',
                        borderRadius: 50,
                        py: 1.375,
                        cursor: 'pointer',
                        transition: 'background 0.2s',
                        '&:hover': { bgcolor: '#d4b8ff' },
                      }}
                    >
                      Book Now →
                    </Box>
                  </MuiLink>
                  <Divider sx={{ my: 2.5, borderColor: 'rgba(255,255,255,0.12)' }} />
                  <Stack spacing={1}>
                    {[
                      '200+ Languages',
                      'HIPAA & Title VI Compliant',
                      'Match in &lt;60 seconds',
                      '100% Certified Interpreters',
                    ].map(item => (
                      <Stack key={item} direction='row' spacing={1} alignItems='center'>
                        <Typography
                          sx={{ color: lavender, fontSize: 13, fontWeight: 700, flexShrink: 0 }}
                        >
                          ✓
                        </Typography>
                        <Typography
                          sx={{ fontSize: 13, color: 'rgba(255,255,255,0.65)' }}
                          dangerouslySetInnerHTML={{ __html: item }}
                        />
                      </Stack>
                    ))}
                  </Stack>
                </Box>

                {/* About this series */}
                <Box
                  sx={{
                    bgcolor: '#fff',
                    border: `1px solid ${border}`,
                    borderRadius: 3,
                    p: '22px',
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: 'Poppins, sans-serif',
                      fontSize: 13,
                      fontWeight: 700,
                      color: '#0D0C2B',
                      mb: 1,
                    }}
                  >
                    About This Series
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: textBody, lineHeight: 1.65 }}>
                    Speakwide publishes weekly articles on interpretation industry trends,
                    compliance guidance, and language access best practices — written for legal,
                    medical, and business professionals.
                  </Typography>
                </Box>
              </Stack>
            </Grid>
          </Grid>

          {/* Related articles */}
          {related.length > 0 && (
            <Box mt={8}>
              <Typography
                sx={{
                  fontFamily: 'Raleway, sans-serif',
                  fontSize: 11,
                  fontWeight: 700,
                  color: blue,
                  textTransform: 'uppercase',
                  letterSpacing: '1.5px',
                  mb: 3,
                }}
              >
                Related Articles
              </Typography>
              <Grid container spacing={2.5}>
                {related.map(article => (
                  <Grid item xs={12} sm={6} md={4} key={article.slug}>
                    <RelatedCard article={article} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </Container>
      </Box>
    </Wrapper>
  );
}

// ─── Redirect /articles/[slug] → /insights/[slug]/ (301 Permanent) ─────────────
export const getServerSideProps: GetServerSideProps = async ({ params }) => {
  const slug = params?.slug as string;
  return {
    redirect: {
      destination: `/insights/${slug}/`,
      permanent: true, // 301 Redirect
    },
  };
};

export default ArticlePage;
