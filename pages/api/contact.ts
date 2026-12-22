import { supportEmail } from '@/config/constants';
import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * Contact, demo-request and newsletter sign-ups from the public site.
 * Emails each one to the Speakwide inbox through SendGrid.
 *
 * Server environment:
 *   SENDGRID_API_KEY    required; without it the endpoint answers 503
 *   CONTACT_FROM_EMAIL  a sender verified in SendGrid (e.g. no-reply@speakwide.com)
 *   CONTACT_TO_EMAIL    optional; defaults to the support address
 */

type TKind = 'contact' | 'demo' | 'newsletter';

interface IContactBody {
  kind?: unknown;
  name?: unknown;
  email?: unknown;
  organization?: unknown;
  phone?: unknown;
  service?: unknown;
  message?: unknown;
  website?: unknown; // honeypot: real visitors never fill it in
  startedAt?: unknown;
}

const kinds: TKind[] = ['contact', 'demo', 'newsletter'];
const kindLabels: Record<TKind, string> = {
  contact: 'Contact request',
  demo: 'Demo request',
  newsletter: 'Newsletter sign-up',
};
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Basic per-IP limit: 5 submissions per 10 minutes per server process.
const windowMs = 10 * 60 * 1000;
const maxPerWindow = 5;
const recent = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter(t => now - t < windowMs);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > maxPerWindow;
}

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = (req.body ?? {}) as IContactBody;
  const kind = kinds.includes(body.kind as TKind) ? (body.kind as TKind) : 'contact';
  const name = clean(body.name, 100);
  const email = clean(body.email, 200);
  const organization = clean(body.organization, 150);
  const phone = clean(body.phone, 40);
  const service = clean(body.service, 60);
  const message = clean(body.message, 4000);

  // Bots: honeypot filled, or submitted faster than a person could type.
  // Answer as if it worked so they don't retry.
  const startedAt = typeof body.startedAt === 'number' ? body.startedAt : 0;
  if (clean(body.website, 200) || (startedAt && Date.now() - startedAt < 2000)) {
    return res.status(200).json({ ok: true });
  }

  if (!emailRe.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (kind !== 'newsletter' && (!name || !message)) {
    return res.status(400).json({ error: 'Please fill in your name and message.' });
  }

  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    'unknown';
  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  }

  const apiKey = process.env.SENDGRID_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL || supportEmail;
  if (!apiKey || !from) {
    console.error('Contact form: SENDGRID_API_KEY or CONTACT_FROM_EMAIL is not set');
    return res.status(503).json({ error: 'The form is unavailable right now.' });
  }

  const fields: Array<[string, string]> = [
    ['Type', kindLabels[kind]],
    ['Name', name],
    ['Email', email],
    ['Organization', organization],
    ['Phone', phone],
    ['Service', service],
    ['Page', clean(req.headers.referer, 300)],
  ];
  const rows = fields.filter(([, v]) => v);
  const text =
    rows.map(([k, v]) => `${k}: ${v}`).join('\n') + (message ? `\n\nMessage:\n${message}` : '');
  const html =
    `<table>${rows
      .map(([k, v]) => `<tr><td><b>${escapeHtml(k)}</b></td><td>${escapeHtml(v)}</td></tr>`)
      .join('')}</table>` +
    (message ? `<p><b>Message</b></p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>` : '');

  try {
    const sg = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: from, name: 'Speakwide Website' },
        reply_to: { email, ...(name ? { name } : {}) },
        subject: `${kindLabels[kind]}${name ? ` from ${name}` : ''}${
          organization ? ` (${organization})` : ''
        }`,
        content: [
          { type: 'text/plain', value: text },
          { type: 'text/html', value: html },
        ],
      }),
    });
    if (!sg.ok) {
      console.error('Contact form: SendGrid error', sg.status, await sg.text());
      return res.status(502).json({ error: 'Your message could not be sent.' });
    }
  } catch (error) {
    console.error('Contact form: SendGrid request failed', error);
    return res.status(502).json({ error: 'Your message could not be sent.' });
  }

  return res.status(200).json({ ok: true });
}
