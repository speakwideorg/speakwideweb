// Security Item 2: /api/download. Runs the production TypeScript module, offline.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function load() {
  const file = path.join(__dirname, '../lib/server/downloadGuard.ts');
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const module = { exports: {} };
  vm.runInNewContext(outputText, {
    module,
    exports: module.exports,
    require,
    Buffer,
    URL,
    AbortController,
    setTimeout,
    clearTimeout,
    Date,
  });
  return module.exports;
}
const guard = load();

const env = {
  NEXT_APP_TOKEN_NAME: 'sw-token',
  NEXT_APP_BASE_URL: 'https://api.example.test',
  NEXT_PUBLIC_S3_CDN_URL: 'https://cdn.speakwide.test/',
};
const cdnFile = 'https://cdn.speakwide.test/uploads/interpreter_certificate/cert.pdf';

function response() {
  const res = { statusCode: 0, headers: {}, body: undefined };
  res.status = code => ((res.statusCode = code), res);
  res.setHeader = (k, v) => (res.headers[k.toLowerCase()] = v);
  res.json = body => (res.body = body);
  res.send = body => (res.body = body);
  return res;
}

function fileFetch({ status = 200, body = 'PDFDATA', headers = {} } = {}) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init });
    return new Response(status >= 300 && status < 400 ? null : body, { status, headers });
  };
  fn.calls = calls;
  return fn;
}

async function download({
  query = { url: cdnFile },
  cookies = { 'sw-token': 'good' },
  method = 'GET',
  headers = {},
  fetchFn = fileFetch(),
  verify = async t => t === 'good',
} = {}) {
  const res = response();
  await guard.handleDownload({ method, query, headers, cookies }, res, {
    env,
    fetch: fetchFn,
    verifySession: verify,
  });
  return { res, fetchFn };
}

test('a signed-in visitor downloads a file from our storage', async () => {
  const { res, fetchFn } = await download({
    query: { url: cdnFile, filename: 'my "cert"\r\n.pdf' },
  });
  assert.equal(res.statusCode, 200);
  assert.equal(String(res.body), 'PDFDATA');
  assert.equal(fetchFn.calls[0].init.redirect, 'manual');
  assert.equal(res.headers['cache-control'], 'private, no-store');
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.match(res.headers['content-disposition'], /^attachment; filename="my cert\.pdf"/);
  assert.doesNotMatch(res.headers['content-disposition'], /[\r\n]/);
});

test('signed out, or a token the API refuses: 401 and nothing fetched', async () => {
  for (const cookies of [{}, { 'sw-token': 'expired' }]) {
    const { res, fetchFn } = await download({ cookies });
    assert.equal(res.statusCode, 401);
    assert.equal(fetchFn.calls.length, 0);
  }
});

test('the onboarding cookie and the x-access-token header also count as signed in', async () => {
  assert.equal((await download({ cookies: { 'sw-token-onboard': 'good' } })).res.statusCode, 200);
  assert.equal(
    (await download({ cookies: {}, headers: { 'x-access-token': 'good' } })).res.statusCode,
    200
  );
});

test('only GET', async () => {
  const { res } = await download({ method: 'POST' });
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.allow, 'GET');
});

test('refuses anything that is not our storage over https', async () => {
  const bad = [
    'http://cdn.speakwide.test/uploads/a.pdf',
    'https://169.254.169.254/latest/meta-data/',
    'https://127.0.0.1/a',
    'https://[::1]/a',
    'https://localhost/a',
    'https://evil.example.com/uploads/a.pdf',
    'https://cdn.speakwide.test.evil.com/a.pdf',
    'https://user:pass@cdn.speakwide.test/a.pdf',
    'https://cdn.speakwide.test:8443/a.pdf',
    'file:///etc/passwd',
  ];
  for (const url of bad) {
    const { res, fetchFn } = await download({ query: { url } });
    assert.equal(res.statusCode, 403, url);
    assert.equal(fetchFn.calls.length, 0, url);
  }
  assert.equal((await download({ query: {} })).res.statusCode, 400);
  assert.equal((await download({ query: { url: 'not a url' } })).res.statusCode, 400);
});

test('the hosts already allowed in next.config still work', async () => {
  const { res } = await download({
    query: { url: 'https://d35se2nt0r15pc.cloudfront.net/uploads/x.png' },
  });
  assert.equal(res.statusCode, 200);
});

test('a redirect from storage is refused, not followed', async () => {
  const fetchFn = fileFetch({ status: 302, headers: { location: 'http://169.254.169.254/' } });
  const { res } = await download({ fetchFn });
  assert.equal(res.statusCode, 403);
  assert.equal(fetchFn.calls.length, 1);
});

test('missing file and storage errors', async () => {
  assert.equal((await download({ fetchFn: fileFetch({ status: 404 }) })).res.statusCode, 404);
  assert.equal((await download({ fetchFn: fileFetch({ status: 500 }) })).res.statusCode, 502);
  const throwing = async () => {
    throw new Error('down');
  };
  assert.equal((await download({ fetchFn: throwing })).res.statusCode, 502);
});

test('a declared size over 100 MB is refused', async () => {
  const fetchFn = fileFetch({ headers: { 'content-length': String(200 * 1024 * 1024) } });
  assert.equal((await download({ fetchFn })).res.statusCode, 413);
});

test('the session check asks the API once and remembers a yes for a minute', async () => {
  const calls = [];
  const apiFetch = async (url, init) => {
    calls.push({ url, token: init.headers['x-access-token'] });
    return new Response('{}', { status: init.headers['x-access-token'] === 'live' ? 200 : 401 });
  };
  const verify = guard.makeSessionVerifier(env, apiFetch);
  assert.equal(await verify('live'), true);
  assert.equal(await verify('live'), true);
  assert.equal(await verify('dead'), false);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, 'https://api.example.test/api/notifications/unread-count');
  assert.equal(
    await guard.makeSessionVerifier({}, apiFetch)('live'),
    false,
    'no API address: refuse'
  );
});

test('safe file names', () => {
  assert.equal(guard.safeFilename('../../etc/passwd', 'x'), 'passwd');
  assert.equal(guard.safeFilename('', '/uploads/a/cert.pdf'), 'cert.pdf');
  assert.equal(guard.safeFilename('a"b;\r\nc.pdf', 'x'), 'abc.pdf');
});
