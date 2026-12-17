/**
 * generate-article.ts
 *
 * Calls the Anthropic Claude API to write a new Speakwide industry article,
 * then saves it as an .mdx file in /content/articles.
 *
 * Usage (run manually from the terminal):
 *   ANTHROPIC_API_KEY=your-key-here npx ts-node scripts/generate-article.ts
 *
 * Or add ANTHROPIC_API_KEY to your .env.local file and run:
 *   npx ts-node scripts/generate-article.ts
 *
 * NOTE: This script is excluded from the Next.js build.
 * It only runs when called directly from the terminal.
 * GitHub Actions is NOT required - run it manually whenever you want a new article.
 */

import fs from 'fs';
import https from 'https';
import path from 'path';
import nextEnv from '@next/env';

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

// ─── Topic type ───────────────────────────────────────────────────────────────
interface ITopic {
  title: string;
  category: string;
  tags: string[];
}

// ─── Config ───────────────────────────────────────────────────────────────────
const anthropicApiKey: string = process.env.ANTHROPIC_API_KEY ?? '';
const articlesDir: string = path.join(process.cwd(), 'content', 'articles');
const AUTHOR = 'Speakwide Editorial';

if (!anthropicApiKey) {
  console.error('');
  console.error('ERROR: ANTHROPIC_API_KEY is not set.');
  console.error('');
  console.error('Run the script like this:');
  console.error('  ANTHROPIC_API_KEY=sk-ant-... npx ts-node scripts/generate-article.ts');
  console.error('');
  console.error('Or add ANTHROPIC_API_KEY=sk-ant-... to your .env.local file.');
  console.error('');
  process.exit(1);
}

// ─── Article topic rotation ───────────────────────────────────────────────────
const TOPICS: ITopic[] = [
  {
    title: 'HIPAA Compliance for Healthcare Interpreters: What Every Clinic Must Know',
    category: 'Medical',
    tags: ['HIPAA', 'healthcare', 'compliance'],
  },
  {
    title: 'Title VI and Language Access: A Guide for Immigration Attorneys',
    category: 'Legal',
    tags: ['Title VI', 'legal', 'immigration'],
  },
  {
    title: 'How Video Remote Interpreting Is Transforming Telehealth',
    category: 'Medical',
    tags: ['VRI', 'telehealth', 'technology'],
  },
  {
    title: 'OSHA Language Requirements on Construction Job Sites',
    category: 'Workplace',
    tags: ['OSHA', 'construction', 'safety'],
  },
  {
    title: 'The 5 Most In-Demand Interpreter Languages in Florida Right Now',
    category: 'Industry',
    tags: ['Florida', 'languages', 'demand'],
  },
  {
    title: 'On-Site vs. Remote Interpreting: How to Choose for Your Practice',
    category: 'Business',
    tags: ['OPI', 'VRI', 'on-site'],
  },
  {
    title: 'How to Evaluate an Interpreter Marketplace Before You Sign Up',
    category: 'Business',
    tags: ['marketplace', 'evaluation', 'business'],
  },
  {
    title: 'Language Access Laws: Federal and State Requirements Explained',
    category: 'Compliance',
    tags: ['compliance', 'law', 'federal'],
  },
  {
    title: 'Medical Interpretation vs. Medical Translation: Key Differences',
    category: 'Medical',
    tags: ['medical', 'translation', 'interpretation'],
  },
  {
    title: 'Growing Your Interpreter Practice: Tips for Certified Professionals',
    category: 'Industry',
    tags: ['interpreters', 'career', 'growth'],
  },
  {
    title: 'LEP Populations by State: Where Language Access Demand Is Highest',
    category: 'Industry',
    tags: ['LEP', 'data', 'demographics'],
  },
  {
    title: 'How Courts Are Adapting to Video Remote Interpreting Post-COVID',
    category: 'Legal',
    tags: ['courts', 'VRI', 'legal'],
  },
  {
    title: 'Haitian Creole Interpreting: Meeting the Needs of South Florida Communities',
    category: 'Industry',
    tags: ['Haitian Creole', 'Florida', 'community'],
  },
  {
    title: 'Stripe Payouts and Interpreter Earnings: What You Should Expect on Marketplaces',
    category: 'Business',
    tags: ['earnings', 'payments', 'marketplace'],
  },
  {
    title: 'The Business Case for Certified Interpretation in HR Onboarding',
    category: 'Business',
    tags: ['HR', 'onboarding', 'business'],
  },
  {
    title: 'Arabic Interpretation Demand in Legal and Medical Settings',
    category: 'Industry',
    tags: ['Arabic', 'legal', 'medical'],
  },
  {
    title: 'What FQHC Operators Need to Know About Title VI Compliance',
    category: 'Medical',
    tags: ['FQHC', 'Title VI', 'compliance'],
  },
  {
    title: 'Over-the-Phone Interpreting: Best Practices for Quick Sessions',
    category: 'Business',
    tags: ['OPI', 'phone', 'best practices'],
  },
  {
    title: 'How Speakwide Auto-Generates Compliance Documentation After Every Session',
    category: 'Compliance',
    tags: ['compliance', 'documentation', 'automation'],
  },
  {
    title: 'Building a Multilingual Workplace: A Guide for HR Managers',
    category: 'Workplace',
    tags: ['HR', 'multilingual', 'workplace'],
  },
  {
    title: 'Interpreter Certification: What CCHI and ATA Credentials Mean for Clients',
    category: 'Industry',
    tags: ['certification', 'CCHI', 'ATA'],
  },
  {
    title: 'The Rise of On-Demand Interpretation: How Technology Is Changing the Industry',
    category: 'Industry',
    tags: ['technology', 'on-demand', 'future'],
  },
  {
    title: 'Mandarin and Cantonese Interpreting: Differences Clients Should Understand',
    category: 'Industry',
    tags: ['Mandarin', 'Cantonese', 'languages'],
  },
  {
    title: 'Depositions and Legal Proceedings: Why Certified Interpreters Are Non-Negotiable',
    category: 'Legal',
    tags: ['deposition', 'legal', 'certified'],
  },
  {
    title: 'Scheduling vs. On-Demand Interpretation: When to Use Each',
    category: 'Business',
    tags: ['scheduling', 'on-demand', 'booking'],
  },
  {
    title: 'How Star Ratings and Reviews Improve Interpreter Quality on Marketplaces',
    category: 'Industry',
    tags: ['ratings', 'reviews', 'quality'],
  },
  {
    title: 'Russian and Ukrainian Interpreting: Meeting Growing Demand in the U.S.',
    category: 'Industry',
    tags: ['Russian', 'Ukrainian', 'languages'],
  },
  {
    title: 'GDPR and CCPA in Interpretation Services: What Data Privacy Means for You',
    category: 'Compliance',
    tags: ['GDPR', 'CCPA', 'privacy'],
  },
  {
    title: 'How Immigration Law Firms Can Streamline Interpretation Workflows',
    category: 'Legal',
    tags: ['immigration', 'law firm', 'workflow'],
  },
  {
    title: 'Vietnamese Interpreting: High-Demand Language in Healthcare and Legal Settings',
    category: 'Industry',
    tags: ['Vietnamese', 'healthcare', 'legal'],
  },
  {
    title: 'What Makes a Great Medical Interpreter: Skills Beyond Language',
    category: 'Medical',
    tags: ['medical', 'skills', 'interpreters'],
  },
  {
    title: 'Construction Safety Training in Spanish: OSHA Requirements and Best Practices',
    category: 'Workplace',
    tags: ['Spanish', 'construction', 'OSHA'],
  },
  {
    title: 'The Role of AI in Interpretation: Augmentation, Not Replacement',
    category: 'Industry',
    tags: ['AI', 'technology', 'future'],
  },
  {
    title: 'Somali Interpreting: Serving Refugee Communities in Healthcare Settings',
    category: 'Medical',
    tags: ['Somali', 'refugee', 'healthcare'],
  },
  {
    title: 'Why Interpreter Marketplaces Beat Traditional Agencies for SMBs',
    category: 'Business',
    tags: ['marketplace', 'agency', 'SMB'],
  },
  {
    title: 'International Business Negotiations: When to Use a Professional Interpreter',
    category: 'Business',
    tags: ['international', 'business', 'negotiations'],
  },
  {
    title: 'Mental Health Interpretation: Special Considerations for Providers',
    category: 'Medical',
    tags: ['mental health', 'medical', 'sensitivity'],
  },
  {
    title: 'Audit-Ready Interpretation: What Regulators Look for in Your Documentation',
    category: 'Compliance',
    tags: ['audit', 'documentation', 'regulators'],
  },
  {
    title: 'Pashto and Dari Interpreting: Underserved Languages With Critical Demand',
    category: 'Industry',
    tags: ['Pashto', 'Dari', 'languages'],
  },
  {
    title: 'Real Estate Closings With LEP Clients: A Guide for Agents and Title Companies',
    category: 'Business',
    tags: ['real estate', 'LEP', 'closing'],
  },
];

// ─── Pick topic for this week ─────────────────────────────────────────────────
function getTopicForThisWeek(): ITopic {
  const weekNumber = Math.floor(Date.now() / (1000 * 60 * 60 * 24 * 7));
  const index = weekNumber % TOPICS.length;
  // Explicit fallback satisfies TypeScript strict noUncheckedIndexedAccess
  const topic: ITopic | undefined = TOPICS[index];
  return topic ?? (TOPICS[0] as ITopic);
}

// ─── Estimate read time ────────────────────────────────────────────────────────
function estimateReadTime(text: string): string {
  const words = text.split(/\s+/).length;
  const minutes = Math.ceil(words / 200);
  return `${minutes} min read`;
}

// ─── Slug generator ───────────────────────────────────────────────────────────
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .slice(0, 80);
}

// ─── Claude API response type ─────────────────────────────────────────────────
interface IClaudeResponse {
  error?: { message: string };
  content: Array<{ type: string; text: string }>;
}

// ─── Claude API call ──────────────────────────────────────────────────────────
function callClaudeAPI(prompt: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    const options = {
      hostname: 'api.anthropic.com',
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': anthropicApiKey,
        'anthropic-version': '2023-06-01',
        'Content-Length': Buffer.byteLength(body),
      },
    };

    const req = https.request(options, res => {
      let data = '';
      res.on('data', (chunk: Buffer) => {
        data += chunk.toString();
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data) as IClaudeResponse;
          if (parsed.error) {
            reject(new Error(`Claude API error: ${parsed.error.message}`));
            return;
          }
          const text = parsed.content[0]?.text ?? '';
          resolve(text);
        } catch {
          reject(new Error(`Failed to parse API response: ${data}`));
        }
      });
    });

    req.on('error', (err: Error) => reject(err));
    req.write(body);
    req.end();
  });
}

// ─── Build the prompt ─────────────────────────────────────────────────────────
function buildPrompt(topic: ITopic): string {
  return `You are writing a professional industry article for Speakwide, an on-demand interpreter marketplace platform serving legal, medical, and business clients in the U.S.

Write a complete, well-structured article on the following topic:

TITLE: ${topic.title}
CATEGORY: ${topic.category}

ARTICLE REQUIREMENTS:
- Length: 800-1,100 words of body content
- Tone: Professional, authoritative, helpful - not salesy. Written for legal, medical, or business professionals.
- Structure: Use clear H2 headings for each major section. Use bullet lists where appropriate.
- Include practical, actionable information and real-world context.
- Mention Speakwide naturally 2-3 times where genuinely relevant (booking interpreters, compliance documentation, marketplace features) - never forced.
- End with a brief 2-3 sentence conclusion.
- Do NOT include the title in the body - it will be added from the frontmatter.
- Do NOT include any introduction that just restates the title.
- Write in plain Markdown (use ## for H2, ### for H3, **bold**, bullet lists with -, etc.)

OUTPUT FORMAT:
Return ONLY the raw Markdown article body - no frontmatter, no code fences, no preamble. Start directly with the first paragraph or first H2.`;
}

// ─── Build excerpt from content ───────────────────────────────────────────────
function extractExcerpt(markdown: string): string {
  const lines = markdown.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (
      trimmed.length > 60 &&
      !trimmed.startsWith('#') &&
      !trimmed.startsWith('-') &&
      !trimmed.startsWith('*')
    ) {
      return trimmed.slice(0, 200) + (trimmed.length > 200 ? '...' : '');
    }
  }
  return markdown.slice(0, 200) + '...';
}

// ─── Write MDX file ───────────────────────────────────────────────────────────
function writeMdxFile(topic: ITopic, content: string): string {
  const today: string =
    new Date().toISOString().split('T')[0] ?? new Date().toISOString().slice(0, 10);
  const slug = slugify(topic.title);
  const excerpt = extractExcerpt(content);
  const readTime = estimateReadTime(content);

  const frontmatter = [
    '---',
    `title: "${topic.title.replace(/"/g, '\\"')}"`,
    `excerpt: "${excerpt.replace(/"/g, '\\"')}"`,
    `date: "${today}"`,
    `category: "${topic.category}"`,
    `tags: [${topic.tags.map((t: string) => `"${t}"`).join(', ')}]`,
    `author: "${AUTHOR}"`,
    `readTime: "${readTime}"`,
    '---',
    '',
    '',
  ].join('\n');

  const fullContent = frontmatter + content;
  const filename = `${today}-${slug}.mdx`;
  const filePath = path.join(articlesDir, filename);

  if (!fs.existsSync(articlesDir)) {
    fs.mkdirSync(articlesDir, { recursive: true });
  }

  fs.writeFileSync(filePath, fullContent, 'utf-8');
  return filePath;
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main(): Promise<void> {
  console.info('');
  console.info('Speakwide Article Generator');
  console.info('============================');

  const topic = getTopicForThisWeek();
  console.info(`Topic:    ${topic.title}`);
  console.info(`Category: ${topic.category}`);
  console.info('Calling Claude API...');
  console.info('');

  try {
    const prompt = buildPrompt(topic);
    const articleContent = await callClaudeAPI(prompt);
    const wordCount = articleContent.split(/\s+/).length;

    console.info(`Article generated: ${wordCount} words`);

    const filePath = writeMdxFile(topic, articleContent);
    console.info(`Saved to: ${filePath}`);
    console.info('');
    console.info('Done! Run yarn dev and visit /articles to see it.');
    console.info('Commit the new .mdx file in content/articles/ and deploy when ready.');
  } catch (error) {
    console.error('Error generating article:', error);
    process.exit(1);
  }
}

main();
