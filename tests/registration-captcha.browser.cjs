const assert = require('node:assert/strict');
const puppeteer = require(
  process.env.CAPTCHA_TEST_PUPPETEER_MODULE || '../../speakwidebackend/node_modules/puppeteer'
);
const origin = process.env.CAPTCHA_TEST_ORIGIN || 'http://127.0.0.1:14384';
const mockGoogle = `window.__captchaWidgets=[];window.grecaptcha={ready:cb=>cb(),render:(host,options)=>{const id=window.__captchaWidgets.push(options)-1;if(options.size!=='invisible'){const b=document.createElement('button');b.type='button';b.textContent='Mock solve checkbox';b.onclick=()=>{options.callback('v2-token');options.callback('duplicate-token')};host.appendChild(b)}return id},execute:async(id,opts)=>{window.__captchaAction=opts.action;if(window.__v3Failure)throw Error('mock failure');if(window.__v3Timeout)return new Promise(()=>{});return 'v3-token'},reset:id=>{}};`;
const browserErrors = [];
(async () => {
  const browser = await puppeteer.launch({
    executablePath: process.env.CAPTCHA_TEST_CHROME || '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1100, height: 1000 });
    page.on('pageerror', e => browserErrors.push(e.message));
    const checkDebugLogs = process.env.CAPTCHA_TEST_DEBUG === 'true';
    let captchaLogs = [];
    let consoleReads = [];
    page.on('console', message => {
      if (message.args().length > 1 && message.text().startsWith('[reCAPTCHA]')) {
        consoleReads.push(
          message
            .args()[1]
            .jsonValue()
            .then(entry => captchaLogs.push(entry))
        );
      }
    });
    async function checkLogs(expected, role = 'organization') {
      if (!checkDebugLogs) return;
      await Promise.all(consoleReads);
      assert.deepEqual(
        captchaLogs.map(entry => `${entry.version}:${entry.event}`),
        expected
      );
      assert.ok(
        captchaLogs.every(
          entry => entry.role === role && entry.attemptId === captchaLogs[0].attemptId
        )
      );
      assert.doesNotMatch(
        JSON.stringify(captchaLogs),
        /v3-token|v2-token|duplicate-token|Password123|jane@example|2025550123|invitation-123|test-onboard-token/
      );
    }
    let requests = [];
    let mode = 'fallback';
    await page.setRequestInterception(true);
    page.on('request', req => {
      const u = req.url();
      if (u.includes('google.com/recaptcha/api.js'))
        return req.respond({
          status: 200,
          contentType: 'application/javascript',
          body: mockGoogle,
        });
      if (
        req.isNavigationRequest() &&
        (u.includes('/auth/verify-otp') || u.includes('/interpreter/onboard/'))
      ) {
        return req.respond({
          status: 200,
          contentType: 'text/html',
          body: 'Registered successfully',
        });
      }
      if (u.includes('/api/') && !u.includes('/_next/')) {
        if (req.method() === 'OPTIONS')
          return req.respond({
            status: 204,
            headers: {
              'access-control-allow-origin': '*',
              'access-control-allow-headers': '*',
              'access-control-allow-methods': '*',
            },
          });
        const headers = {
          'access-control-allow-origin': '*',
          'access-control-expose-headers': 'Retry-After',
          'retry-after': '1',
        };
        if (u.includes('/user/signup-web') || u.includes('/interpreter/signup/v2')) {
          const body = req.postData() || '';
          requests.push({ url: u, body });
          let status = 200,
            data = {
              status: 200,
              data: { token: 'test-onboard-token', user: { has_sms_consent: true } },
            };
          if (mode === 'fallback' && requests.length === 1) {
            status = 403;
            data = {
              status: 403,
              code: 'RECAPTCHA_V2_REQUIRED',
              requiresRecaptchaV2: true,
              message: 'Complete checkbox',
            };
          }
          if (mode === 'rate' && requests.length === 1) {
            status = 429;
            data = { status: 429, message: 'Too many requests' };
          }
          if (mode === 'invalid-v2') {
            status = 403;
            data =
              requests.length === 1
                ? { status: 403, code: 'RECAPTCHA_V2_REQUIRED' }
                : {
                    status: 403,
                    message: "We couldn't verify that you're human. Please try again.",
                  };
          }
          if (mode === 'network') return req.abort('failed');
          if (mode === 'validation') {
            status = 400;
            data = { status: 400, message: 'Invalid registration data' };
          }
          return req.respond({
            status,
            headers,
            contentType: 'application/json',
            body: JSON.stringify(data),
          });
        }
        return req.respond({
          status: 200,
          headers,
          contentType: 'application/json',
          body: JSON.stringify({
            status: 200,
            data: /\/(language|areaofexpertise)\/list/.test(u) ? [] : { content: 'Test agreement' },
          }),
        });
      }
      if (!u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:'))
        return req.abort();
      req.continue();
    });
    async function clickText(text, scope = 'document') {
      await page.waitForFunction(
        (text, scope) =>
          Array.from(
            (scope === 'dialog'
              ? document.querySelector('[role="dialog"]')
              : document
            ).querySelectorAll('button')
          ).some(b => b.textContent.trim() === text && !b.disabled),
        { timeout: 20000 },
        text,
        scope
      );
      await page.evaluate(
        (text, scope) =>
          Array.from(
            (scope === 'dialog'
              ? document.querySelector('[role="dialog"]')
              : document
            ).querySelectorAll('button')
          )
            .find(b => b.textContent.trim() === text && !b.disabled)
            .click(),
        text,
        scope
      );
    }
    async function fill(role, extra = '') {
      await Promise.all(consoleReads);
      captchaLogs = [];
      consoleReads = [];
      requests = [];
      await page.deleteCookie(...(await page.cookies()));
      await page.goto(origin + '/auth/sign-up/?type=' + role + extra, {
        waitUntil: 'networkidle2',
        timeout: 90000,
      });
      await page.waitForSelector('input[placeholder="Enter your name"]', { timeout: 60000 });
      await page.type('input[placeholder="Enter your name"]', 'Jane Example');
      await page.type('input[placeholder="Enter your email"]', 'jane@example.com');
      await page.type('input[placeholder="Enter your phone number"]', '2025550123');
      await page.type('input[placeholder="Enter your password"]', 'Password123!');
      await page.type('input[placeholder="Re-Enter your password"]', 'Password123!');
      // Include SMS consent in the captured registration payload.
      const checkbox = await page.$('input[type="checkbox"]');
      if (checkbox) await checkbox.click();
    }
    async function agree() {
      await clickText('Continue');
      await page.waitForSelector('[role="dialog"]');
      await page.click('[role="dialog"] input[type="checkbox"]');
      await page.evaluate(() => {
        const b = Array.from(
          document.querySelector('[role="dialog"]').querySelectorAll('button')
        ).find(b => b.textContent.trim() === 'Continue');
        b.click();
        b.click();
      });
    }
    await fill('organization', '&sharingId=invitation-123');
    await agree();
    await page.waitForSelector('button', { timeout: 30000 });
    await clickText('Mock solve checkbox');
    await page.waitForFunction(() => location.pathname.includes('/auth/verify-otp'), {
      timeout: 30000,
    });
    assert.equal(requests.length, 2);
    assert.match(requests[0].body, /v3-token/);
    assert.match(requests[1].body, /v2-token/);
    assert.match(requests[1].body, /invitation-123/);
    assert.match(requests[1].body, /name="has_sms_consent"\r\n\r\ntrue/);
    assert.equal((requests[1].body.match(/name="recaptchaToken"/g) || []).length, 1);
    const fallbackEvents = [
      'v3:token_generation_started',
      'v3:token_generated',
      'v3:submitted',
      'v3:rejected',
      'v2:requested',
      'v2:widget_ready',
      'v2:token_generated',
      'v2:submitted',
      'v2:accepted',
    ];
    await checkLogs(fallbackEvents);
    console.info(
      'PASS user: decline → checkbox → automatic retry, consent/invitation preserved, duplicate solve ignored'
    );
    await fill('interpreter');
    await agree();
    await clickText('Mock solve checkbox');
    await page.waitForFunction(() => location.pathname.includes('/interpreter/onboard/'), {
      timeout: 30000,
    });
    assert.equal(requests.length, 2);
    const before = JSON.parse(requests[0].body),
      after = JSON.parse(requests[1].body);
    assert.equal(after.recaptchaVersion, 'v2');
    assert.equal(after.recaptchaToken, 'v2-token');
    delete before.recaptchaToken;
    delete before.recaptchaVersion;
    delete after.recaptchaToken;
    delete after.recaptchaVersion;
    assert.deepEqual(before, after);
    assert.equal(await page.evaluate(() => window.__captchaAction), 'interpreter_signup');
    await checkLogs(fallbackEvents, 'interpreter');
    console.info(
      'PASS interpreter: original JSON preserved, correct action, one automatic v2 retry'
    );
    mode = 'success';
    await fill('organization');
    await agree();
    await page.waitForFunction(() => location.pathname.includes('/auth/verify-otp'), {
      timeout: 30000,
    });
    assert.equal(requests.length, 1);
    await checkLogs([
      'v3:token_generation_started',
      'v3:token_generated',
      'v3:submitted',
      'v3:accepted',
    ]);
    console.info('PASS v3 success: no checkbox or second request');
    mode = 'success';
    await fill('organization');
    await page.evaluate(() => (window.__v3Failure = true));
    await agree();
    await clickText('Mock solve checkbox');
    await page.waitForFunction(() => location.pathname.includes('/auth/verify-otp'), {
      timeout: 30000,
    });
    assert.equal(requests.length, 1);
    assert.match(requests[0].body, /v2-token/);
    await checkLogs([
      'v3:token_generation_started',
      'v3:token_generation_failed',
      'v2:requested',
      'v2:widget_ready',
      'v2:token_generated',
      'v2:submitted',
      'v2:accepted',
    ]);
    console.info('PASS client v3 failure: direct verified v2');
    mode = 'success';
    await fill('organization');
    await page.evaluate(() => (window.__v3Timeout = true));
    await agree();
    await clickText('Mock solve checkbox');
    await page.waitForFunction(() => location.pathname.includes('/auth/verify-otp'), {
      timeout: 30000,
    });
    await checkLogs([
      'v3:token_generation_started',
      'v3:token_generation_timed_out',
      'v2:requested',
      'v2:widget_ready',
      'v2:token_generated',
      'v2:submitted',
      'v2:accepted',
    ]);
    console.info('PASS v3 timeout: timed-out event and direct v2 fallback');
    mode = 'fallback';
    await fill('organization');
    await agree();
    await page.waitForFunction(() => window.__captchaWidgets.some(w => w.size !== 'invisible'));
    await page.evaluate(() =>
      window.__captchaWidgets
        .filter(w => w.size !== 'invisible')
        .at(-1)
        ['expired-callback']()
    );
    await page.waitForFunction(() => document.body.textContent.includes('The check expired'));
    await clickText('Back to form');
    assert.equal(
      await page.$eval('input[placeholder="Enter your email"]', el => el.value),
      'jane@example.com'
    );
    await page.evaluate(() =>
      window.__captchaWidgets
        .filter(w => w.size !== 'invisible')
        .forEach(w => w.callback('stale-token'))
    );
    assert.equal(requests.length, 1);
    await checkLogs([...fallbackEvents.slice(0, 6), 'v2:expired', 'v2:cancelled']);
    console.info('PASS cancellation preserves inputs and ignores stale solve callbacks');
    mode = 'rate';
    await fill('organization');
    await agree();
    await page.waitForFunction(() => document.body.textContent.includes('Try again in'), {
      timeout: 30000,
    });
    await clickText('Mock solve checkbox');
    await page.waitForFunction(() => location.pathname.includes('/auth/verify-otp'), {
      timeout: 30000,
    });
    assert.equal(requests.length, 2);
    await checkLogs([
      'v3:token_generation_started',
      'v3:token_generated',
      'v3:submitted',
      'v3:rate_limited',
      'v2:requested',
      'v2:widget_ready',
      'v2:token_generated',
      'v2:submitted',
      'v2:accepted',
    ]);
    if (checkDebugLogs)
      assert.equal(captchaLogs.find(entry => entry.event === 'rate_limited').outcome, 'unknown');
    console.info('PASS 429 cooldown: fresh checkbox after wait, original payload retained');
    mode = 'validation';
    await fill('organization');
    await agree();
    await page.waitForFunction(
      () => document.body.textContent.includes('Invalid registration data'),
      { timeout: 30000 }
    );
    assert.equal(requests.length, 1);
    assert.equal(
      await page.evaluate(() =>
        Array.from(document.querySelectorAll('button')).some(
          b => b.textContent === 'Mock solve checkbox'
        )
      ),
      false
    );
    await checkLogs([
      'v3:token_generation_started',
      'v3:token_generated',
      'v3:submitted',
      'v3:registration_failed',
    ]);
    if (checkDebugLogs) assert.equal(captchaLogs.at(-1).outcome, 'unknown');
    console.info('PASS ordinary errors do not trigger fallback or automatic retries');
    mode = 'invalid-v2';
    await fill('organization');
    await agree();
    await clickText('Mock solve checkbox');
    await page.waitForFunction(() =>
      document.body.textContent.includes("We couldn't verify that you're human.")
    );
    await clickText('Back to form');
    await checkLogs([
      ...fallbackEvents.slice(0, 8),
      'v2:rejected',
      'v2:widget_ready',
      'v2:cancelled',
    ]);
    console.info('PASS invalid v2: rejected log and fresh challenge');
    mode = 'network';
    await fill('organization');
    await agree();
    await page.waitForFunction(() => document.body.textContent.includes('Something went wrong'));
    await checkLogs([
      'v3:token_generation_started',
      'v3:token_generated',
      'v3:submitted',
      'v3:network_failed',
    ]);
    if (checkDebugLogs) assert.equal(captchaLogs.at(-1).outcome, 'unknown');
    console.info('PASS network failure: unknown CAPTCHA outcome');
    const bridgePage = await browser.newPage();
    await bridgePage.setRequestInterception(true);
    bridgePage.on('request', req => {
      if (req.url().includes('google.com/recaptcha/api.js'))
        return req.respond({
          status: 200,
          contentType: 'application/javascript',
          body: mockGoogle,
        });
      if (!req.url().startsWith(origin) && !req.url().startsWith('data:')) return req.abort();
      req.continue();
    });
    await bridgePage.evaluateOnNewDocument(() => {
      window.__bridge = [];
      window.ReactNativeWebView = { postMessage: msg => window.__bridge.push(JSON.parse(msg)) };
    });
    await bridgePage.goto(origin + '/captcha/mobile/?attemptId=mobile-test-1', {
      waitUntil: 'networkidle2',
      timeout: 90000,
    });
    await bridgePage.waitForFunction(() => window.__bridge.some(m => m.type === 'ready'), {
      timeout: 30000,
    });
    await bridgePage.evaluate(() =>
      Array.from(document.querySelectorAll('button'))
        .find(b => b.textContent === 'Mock solve checkbox')
        .click()
    );
    const messages = await bridgePage.evaluate(() => window.__bridge);
    assert.equal(messages.filter(m => m.type === 'solved').length, 1);
    assert.equal(messages.find(m => m.type === 'solved').attemptId, 'mobile-test-1');
    assert.equal(messages.find(m => m.type === 'solved').version, 1);
    console.info('PASS mobile hosted page: ready/solved bridge, attempt ID, duplicate suppression');
    assert.deepEqual(browserErrors, [], 'Unexpected browser errors');
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e.stack);
  process.exit(1);
});
