import type { NextApiRequest, NextApiResponse } from 'next';

type VerifyResponse =
  | {
      success: true;
      challenge_ts?: string;
      hostname?: string;
      score?: number;
      action?: string;
      'error-codes'?: string[];
    }
  | {
      success: false;
      score?: number;
      action?: string;
      'error-codes'?: string[];
    };

export default async function handler(req: NextApiRequest, res: NextApiResponse<VerifyResponse>) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false });
  }

  const token = (req.body as { token?: unknown; action?: unknown } | undefined)?.token;
  if (typeof token !== 'string' || token.length === 0) {
    return res.status(400).json({ success: false });
  }

  const expectedAction = (req.body as { action?: unknown } | undefined)?.action;
  const action = typeof expectedAction === 'string' ? expectedAction : undefined;

  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    return res.status(500).json({ success: false, 'error-codes': ['missing-input-secret'] });
  }

  const minScoreRaw = process.env.RECAPTCHA_V3_SCORE_THRESHOLD;
  const minScore = minScoreRaw ? Number(minScoreRaw) : 0.5;
  const minScoreSafe = Number.isFinite(minScore) ? minScore : 0.5;

  try {
    const params = new URLSearchParams();
    params.set('secret', secret);
    params.set('response', token);

    const googleRes = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });

    const data = (await googleRes.json()) as VerifyResponse;

    const scoreOk =
      typeof data.score === 'number' ? data.score >= minScoreSafe : true; /* v2 fallback */
    const actionOk = action ? data.action === action : true;

    if (data.success && scoreOk && actionOk) {
      return res.status(200).json(data);
    }

    return res.status(200).json({
      success: false,
      score: data.score,
      action: data.action,
      'error-codes': data['error-codes'],
    });
  } catch {
    return res.status(200).json({ success: false, 'error-codes': ['recaptcha-not-reachable'] });
  }
}
