import {
  blue,
  bluePale,
  border,
  lavender,
  navy,
  offWhite,
  shadowLg,
  shadowMd,
  textBody,
  textMuted,
} from '@/config/constants';
import Wrapper from '@/layout/wrapper/Wrapper';
import { Box, Container, Grid, Link as MuiLink, Stack, Typography } from '@mui/material';
import { GetServerSideProps } from 'next';
// import fs from 'fs';
// import matter from 'gray-matter';
// import { GetStaticProps } from 'next';
import NextLink from 'next/link';
// import path from 'path';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface IArticleMeta {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  category: string;
  readTime: string;
  author: string;
}

interface IArticlesPageProps {
  articles: IArticleMeta[];
}

// ─── Category color map ───────────────────────────────────────────────────────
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

// ─── Article Card ─────────────────────────────────────────────────────────────
function ArticleCard({ article }: { article: IArticleMeta }) {
  const { bg, color } = getCategoryStyle(article.category);

  return (
    <MuiLink component={NextLink} href={`/articles/${article.slug}/`} underline='none'>
      <Box
        sx={{
          bgcolor: '#fff',
          border: `1px solid ${border}`,
          borderRadius: 3,
          p: '28px 24px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          transition: 'box-shadow 0.2s, transform 0.2s',
          cursor: 'pointer',
          '&:hover': {
            boxShadow: shadowMd,
            transform: 'translateY(-4px)',
          },
        }}
      >
        {/* Category + Read time */}
        <Stack direction='row' justifyContent='space-between' alignItems='center' mb={1.5}>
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
              bgcolor: bg,
              color,
            }}
          >
            {article.category}
          </Box>
          <Typography sx={{ fontSize: 12, color: textMuted }}>{article.readTime}</Typography>
        </Stack>

        {/* Title */}
        <Typography
          sx={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: 17,
            fontWeight: 700,
            color: '#0D0C2B',
            lineHeight: 1.3,
            mb: 1.25,
            flex: 1,
          }}
        >
          {article.title}
        </Typography>

        {/* Excerpt */}
        <Typography
          sx={{
            fontSize: 13,
            color: textBody,
            lineHeight: 1.65,
            mb: 2.5,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {article.excerpt}
        </Typography>

        {/* Footer */}
        <Stack
          direction='row'
          justifyContent='space-between'
          alignItems='center'
          sx={{ pt: 2, borderTop: `1px solid ${border}` }}
        >
          <Typography sx={{ fontSize: 12, color: textMuted }}>{article.author}</Typography>
          <Typography sx={{ fontSize: 12, color: textMuted }}>
            {new Date(article.date).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </Typography>
        </Stack>
      </Box>
    </MuiLink>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
function ArticlesPage({ articles }: IArticlesPageProps) {
  const featured = articles[0];
  const rest = articles.slice(1);

  return (
    <Wrapper
      isFixedHeader
      title='Articles & Resources | Speakwide'
      description='Expert articles on legal, medical, and business interpretation — compliance guides, industry trends, and practical resources.'
      canonical='https://speakwide.com/articles/'
      url='https://speakwide.com/articles/'
    >
      {/* Hero header */}
      <Box
        sx={{
          background: `linear-gradient(140deg,#0d0b38 0%,${navy} 45%,#1d1a6a 100%)`,
          py: { xs: 7, md: 10 },
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: -100,
            right: -80,
            width: 500,
            height: 500,
            borderRadius: '50%',
            background: 'radial-gradient(circle,rgba(195,163,255,0.12) 0%,transparent 65%)',
            pointerEvents: 'none',
          },
        }}
      >
        <Container maxWidth='lg' sx={{ position: 'relative', zIndex: 1 }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              background: 'rgba(195,163,255,0.15)',
              color: lavender,
              fontFamily: 'Raleway, sans-serif',
              fontSize: 11,
              fontWeight: 700,
              px: 2,
              py: 0.75,
              borderRadius: 50,
              border: '1px solid rgba(195,163,255,0.3)',
              mb: 2.5,
              textTransform: 'uppercase',
              letterSpacing: '1px',
            }}
          >
            <Box
              component='span'
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: lavender,
                '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
                animation: 'pulse 2s infinite',
              }}
            />
            Updated Weekly by AI
          </Box>

          <Typography
            component='h1'
            sx={{
              fontFamily: 'Poppins, sans-serif',
              fontSize: { xs: 28, md: 48 },
              fontWeight: 800,
              color: '#fff',
              letterSpacing: '-1px',
              lineHeight: 1.08,
              mb: 2,
            }}
          >
            Interpretation{' '}
            <Box component='span' sx={{ color: lavender }}>
              Industry
            </Box>{' '}
            Insights
          </Typography>

          <Typography
            sx={{
              fontSize: 17,
              color: 'rgba(255,255,255,0.65)',
              lineHeight: 1.7,
              maxWidth: 560,
            }}
          >
            Expert articles on legal, medical, and business interpretation — compliance guides,
            industry trends, and practical resources. Published weekly.
          </Typography>
        </Container>
      </Box>

      {/* Articles */}
      <Box sx={{ bgcolor: offWhite, py: 8 }}>
        <Container maxWidth='lg'>
          {/* Featured article */}
          {featured && (
            <Box mb={6}>
              <Typography
                sx={{
                  fontFamily: 'Raleway, sans-serif',
                  fontSize: 11,
                  fontWeight: 700,
                  color: blue,
                  textTransform: 'uppercase',
                  letterSpacing: '1.5px',
                  mb: 2,
                }}
              >
                Featured Article
              </Typography>
              <MuiLink component={NextLink} href={`/articles/${featured.slug}/`} underline='none'>
                <Box
                  sx={{
                    bgcolor: '#fff',
                    border: `1px solid ${border}`,
                    borderRadius: 4,
                    p: { xs: '28px 24px', md: '40px 48px' },
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '1fr auto' },
                    gap: { xs: 3, md: 6 },
                    alignItems: 'center',
                    transition: 'box-shadow 0.2s, transform 0.2s',
                    '&:hover': { boxShadow: shadowLg, transform: 'translateY(-4px)' },
                    cursor: 'pointer',
                  }}
                >
                  <Box>
                    <Stack direction='row' spacing={1.5} alignItems='center' mb={2}>
                      <Box
                        sx={{
                          fontFamily: 'Raleway, sans-serif',
                          fontSize: 11,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '1px',
                          px: 1.5,
                          py: 0.5,
                          borderRadius: 50,
                          bgcolor: getCategoryStyle(featured.category).bg,
                          color: getCategoryStyle(featured.category).color,
                        }}
                      >
                        {featured.category}
                      </Box>
                      <Typography sx={{ fontSize: 12, color: textMuted }}>
                        {featured.readTime}
                      </Typography>
                    </Stack>

                    <Typography
                      sx={{
                        fontFamily: 'Poppins, sans-serif',
                        fontSize: { xs: 20, md: 26 },
                        fontWeight: 800,
                        color: '#0D0C2B',
                        lineHeight: 1.2,
                        letterSpacing: '-0.5px',
                        mb: 1.5,
                      }}
                    >
                      {featured.title}
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: 15,
                        color: textBody,
                        lineHeight: 1.65,
                        mb: 2.5,
                        maxWidth: 620,
                      }}
                    >
                      {featured.excerpt}
                    </Typography>

                    <Stack direction='row' spacing={2} alignItems='center'>
                      <Typography sx={{ fontSize: 13, color: textMuted }}>
                        {featured.author}
                      </Typography>
                      <Typography sx={{ fontSize: 13, color: textMuted }}>·</Typography>
                      <Typography sx={{ fontSize: 13, color: textMuted }}>
                        {new Date(featured.date).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </Typography>
                    </Stack>
                  </Box>

                  <Box
                    sx={{
                      bgcolor: navy,
                      borderRadius: 3,
                      p: '20px 28px',
                      textAlign: 'center',
                      minWidth: { md: 160 },
                      display: { xs: 'none', md: 'block' },
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: 'Poppins, sans-serif',
                        fontSize: 36,
                        fontWeight: 800,
                        color: lavender,
                        lineHeight: 1,
                      }}
                    >
                      {new Date(featured.date).toLocaleDateString('en-US', { day: 'numeric' })}
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: 'Raleway, sans-serif',
                        fontSize: 13,
                        fontWeight: 600,
                        color: 'rgba(255,255,255,0.60)',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                      }}
                    >
                      {new Date(featured.date).toLocaleDateString('en-US', { month: 'short' })}
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: 'Raleway, sans-serif',
                        fontSize: 12,
                        color: 'rgba(255,255,255,0.40)',
                        mt: 0.5,
                      }}
                    >
                      {new Date(featured.date).getFullYear()}
                    </Typography>
                  </Box>
                </Box>
              </MuiLink>
            </Box>
          )}

          {/* Rest of articles grid */}
          {rest.length > 0 && (
            <>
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
                All Articles
              </Typography>
              <Grid container spacing={3}>
                {rest.map(article => (
                  <Grid item xs={12} sm={6} md={4} key={article.slug}>
                    <ArticleCard article={article} />
                  </Grid>
                ))}
              </Grid>
            </>
          )}

          {/* Empty state */}
          {articles.length === 0 && (
            <Box textAlign='center' py={10}>
              <Typography sx={{ fontSize: 48, mb: 2 }}>📝</Typography>
              <Typography
                sx={{
                  fontFamily: 'Poppins, sans-serif',
                  fontSize: 22,
                  fontWeight: 700,
                  color: '#0D0C2B',
                  mb: 1.5,
                }}
              >
                First article coming soon
              </Typography>
              <Typography sx={{ fontSize: 15, color: textBody }}>
                Weekly industry insights on interpretation, compliance, and language access —
                published automatically.
              </Typography>
            </Box>
          )}
        </Container>
      </Box>

      {/* CTA footer strip */}
      <Box sx={{ bgcolor: navy, py: 6, textAlign: 'center' }}>
        <Container maxWidth='sm'>
          <Typography
            sx={{
              fontFamily: 'Poppins, sans-serif',
              fontSize: 22,
              fontWeight: 800,
              color: '#fff',
              mb: 1.5,
            }}
          >
            Need a Certified Interpreter?
          </Typography>
          <Typography sx={{ fontSize: 14, color: 'rgba(255,255,255,0.65)', mb: 3 }}>
            From what you've read — Speakwide connects you with certified interpreters in under 60
            seconds.
          </Typography>
          <MuiLink component={NextLink} href='https://speakwide.com' underline='none'>
            <Box
              component='button'
              sx={{
                fontFamily: 'Raleway, sans-serif',
                fontSize: 15,
                fontWeight: 700,
                color: navy,
                bgcolor: lavender,
                border: 'none',
                borderRadius: 50,
                px: 4,
                py: 1.5,
                cursor: 'pointer',
                transition: 'background 0.2s, transform 0.15s',
                '&:hover': { bgcolor: '#d4b8ff', transform: 'translateY(-2px)' },
              }}
            >
              Book an Interpreter Now →
            </Box>
          </MuiLink>
        </Container>
      </Box>
    </Wrapper>
  );
}

// ─── Redirect /articles → /insights/ (301 Permanent) ───────────────────────────
export const getServerSideProps: GetServerSideProps = async () => {
  return {
    redirect: {
      destination: `/insights/`,
      permanent: true, // 301 Redirect
    },
  };
};

export default ArticlesPage;
