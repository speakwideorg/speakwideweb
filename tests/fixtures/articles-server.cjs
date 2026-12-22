/**
 * Loaded into `next start` for the analytics tests so /insights/test-article/ exists
 * without GitHub: NODE_OPTIONS="--require ./tests/fixtures/articles-server.cjs"
 */
const realFetch = globalThis.fetch;
const paragraphs = '<p>Language access guidance.</p>'.repeat(80);
const links = `
  <a href="/referral/">Request an Interpreter</a>
  <a href="https://speakwide.com/demo/">Book a Demo</a>
  <a href="tel:3053308071">Contact</a>
  <a href="/insights/another-article/">Related</a>
  <a href="/resources/checklist.pdf">Checklist</a>
  <a href="/auth/sign-up/?type=organization">Register your business</a>`;

globalThis.fetch = async (input, init) => {
  const url = String(input?.url || input);
  if (url.includes('/contents/articles')) {
    return Response.json([
      { name: '2026-01-01-test-article.md', download_url: 'https://articles.test/article.md' },
    ]);
  }
  if (url === 'https://articles.test/article.md') {
    return new Response(
      '---\ntitle: Test article\ndate: 2026-01-01\ncategory: Compliance\n---\nBody'
    );
  }
  if (url === 'https://api.github.com/markdown') return new Response(paragraphs + links);
  return realFetch(input, init);
};
