/**
 * Server-side checks for /api/download (security Item 2).
 *
 * The download page fetches a file on the server and sends it back as an attachment. Before
 * this, it fetched any address it was given, for anyone, following redirects: our server
 * could be used to reach other sites or internal systems. Now:
 *   - GET only;
 *   - the visitor must be signed in (the login cookie is checked with the API, not just read);
 *   - only https addresses on our own file storage hosts, default port, no user:password,
 *     no IP addresses;
 *   - redirects are refused;
 *   - the file name is cleaned and the answer is never cached or sniffed.
 *
 * No framework imports: tests compile and run this file on its own.
 */

/** Our file storage: the CDN in NEXT_PUBLIC_S3_CDN_URL, plus the hosts allowed in next.config. */
const knownStorageHosts = [
  'd35se2nt0r15pc.cloudfront.net',
  'dn9kwwc18qqd2.cloudfront.net',
  'speak-wide.dedicateddevelopers.us',
];

const maxBytes = 100 * 1024 * 1024;
const verifyTimeoutMs = 5000;
const fetchTimeoutMs = 60000;
const sessionCacheMs = 60 * 1000;

export interface IDownloadRequest {
  method?: string;
  query: Record<string, string | string[] | undefined>;
  headers: Record<string, string | string[] | undefined>;
  cookies: Partial<Record<string, string>>;
}

export interface IDownloadResponse {
  status(code: number): IDownloadResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
  send(body: Buffer): void;
}

export interface IDownloadDeps {
  env: Record<string, string | undefined>;
  fetch: typeof fetch;
  /** True when the API accepts this login token. */
  verifySession: (token: string) => Promise<boolean>;
}

export function allowedStorageHosts(env: Record<string, string | undefined>): string[] {
  const hosts = new Set(knownStorageHosts);
  try {
    if (env.NEXT_PUBLIC_S3_CDN_URL) hosts.add(new URL(env.NEXT_PUBLIC_S3_CDN_URL).hostname);
  } catch {
    // An unreadable CDN setting adds nothing
  }
  return [...hosts].map(h => h.toLowerCase());
}

const isIpLiteral = (host: string) =>
  /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':') || host.startsWith('[');

type TUrlCheck = { ok: true; url: URL } | { ok: false; status: number; error: string };

/** Only https addresses on our storage hosts, default port, no credentials, no IPs. */
export function checkStorageUrl(raw: unknown, hosts: string[]): TUrlCheck {
  if (typeof raw !== 'string' || !raw.trim()) {
    return { ok: false, status: 400, error: 'URL parameter is required' };
  }
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return { ok: false, status: 400, error: 'Invalid URL' };
  }
  const host = url.hostname.toLowerCase();
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.port ||
    isIpLiteral(host) ||
    !hosts.includes(host)
  ) {
    return { ok: false, status: 403, error: 'This file cannot be downloaded here' };
  }
  return { ok: true, url };
}

/** A plain file name: no folders, quotes, line breaks or control characters. */
export function safeFilename(name: unknown, fallback: string): string {
  const pick = (value: unknown) =>
    String(value || '')
      .split(/[\\/]/)
      .pop()!
      // eslint-disable-next-line no-control-regex
      .replace(/[\u0000-\u001f\u007f"';]/g, '')
      .trim()
      .slice(0, 150);
  return pick(name) || pick(fallback) || 'download';
}

const headerValue = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) || '';

/** The login token: header first, then the login cookie, then the onboarding cookie. */
export function readSessionToken(
  req: IDownloadRequest,
  env: Record<string, string | undefined>
): string {
  const bearer = headerValue(req.headers.authorization);
  const fromHeader =
    headerValue(req.headers['x-access-token']) ||
    (bearer.startsWith('Bearer ') ? bearer.slice(7) : '');
  const name = env.NEXT_APP_TOKEN_NAME || '';
  const fromCookie = name ? req.cookies[name] || req.cookies[`${name}-onboard`] || '' : '';
  return (fromHeader || fromCookie || '').trim();
}

const verifiedSessions = new Map<string, number>();

/** Asks the API whether this token is a live sign-in. Remembers a yes for a minute. */
export function makeSessionVerifier(
  env: Record<string, string | undefined>,
  fetchFn: typeof fetch
) {
  return async (token: string): Promise<boolean> => {
    const base = (env.NEXT_APP_BASE_URL || '').replace(/\/+$/, '');
    if (!base || !token) return false;
    const until = verifiedSessions.get(token);
    if (until && until > Date.now()) return true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), verifyTimeoutMs);
    try {
      const res = await fetchFn(`${base}/api/notifications/unread-count`, {
        headers: { 'x-access-token': token },
        signal: controller.signal,
        redirect: 'error',
      });
      if (!res.ok) return false;
      if (verifiedSessions.size > 1000) verifiedSessions.clear();
      verifiedSessions.set(token, Date.now() + sessionCacheMs);
      return true;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  };
}

export async function handleDownload(
  req: IDownloadRequest,
  res: IDownloadResponse,
  deps: IDownloadDeps
): Promise<void> {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const token = readSessionToken(req, deps.env);
  if (!token || !(await deps.verifySession(token))) {
    res.status(401).json({ error: 'Please sign in to download files' });
    return;
  }

  const checked = checkStorageUrl(req.query.url, allowedStorageHosts(deps.env));
  if (!checked.ok) {
    res.status(checked.status).json({ error: checked.error });
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), fetchTimeoutMs);
  try {
    const fileResponse = await deps.fetch(checked.url.toString(), {
      redirect: 'manual',
      signal: controller.signal,
    });
    if (fileResponse.status >= 300 && fileResponse.status < 400) {
      res.status(403).json({ error: 'This file cannot be downloaded here' });
      return;
    }
    if (!fileResponse.ok) {
      res
        .status(fileResponse.status === 404 ? 404 : 502)
        .json({ error: 'Failed to fetch file from storage' });
      return;
    }
    const declared = Number(fileResponse.headers.get('content-length') || 0);
    if (declared > maxBytes) {
      res.status(413).json({ error: 'File is too large to download here' });
      return;
    }
    const buffer = Buffer.from(await fileResponse.arrayBuffer());
    if (buffer.length > maxBytes) {
      res.status(413).json({ error: 'File is too large to download here' });
      return;
    }

    const name = safeFilename(req.query.filename, checked.url.pathname);
    const ascii = name.replace(/[^\x20-\x7e]/g, '_');
    res.setHeader(
      'Content-Type',
      fileResponse.headers.get('content-type') || 'application/octet-stream'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`
    );
    res.status(200).send(buffer);
  } catch {
    res.status(502).json({ error: 'Failed to process file download' });
  } finally {
    clearTimeout(timer);
  }
}
