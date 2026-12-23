import { handleDownload, makeSessionVerifier } from '@/lib/server/downloadGuard';
import type { NextApiRequest, NextApiResponse } from 'next';

// Named one by one so Next.js fills them in at build time, as for the rest of the site.
const env = {
  NEXT_APP_BASE_URL: process.env.NEXT_APP_BASE_URL,
  NEXT_APP_TOKEN_NAME: process.env.NEXT_APP_TOKEN_NAME,
  NEXT_PUBLIC_S3_CDN_URL: process.env.NEXT_PUBLIC_S3_CDN_URL,
};

// Signed-in visitors only, our file storage only, no redirects (security Item 2).
const verifySession = makeSessionVerifier(env, fetch);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  return handleDownload(req, res, { env, fetch, verifySession });
}
