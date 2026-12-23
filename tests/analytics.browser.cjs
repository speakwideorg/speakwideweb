/**
 * End-to-end GA4 checks against a production build.
 *
 * Uses Google's real gtag.js, but every hit is captured here and answered locally:
 * Chrome cannot resolve any outside host, so nothing reaches GA4, Stripe or our API.
 *
 *   npm run build                                 (with NEXT_APP_BASE_URL=http://localhost:14500,
 *                                                  NEXT_APP_TOKEN_NAME=sw-token, NEXT_APP_PROJECT_NAME=SpeakWide)
 *   TZ=UTC NODE_OPTIONS="--require ./tests/fixtures/articles-server.cjs" npx next start -p 14384
 *   npm run test:analytics:browser
 *
 * The site is opened as http://speakwide.com:14384, mapped to this computer, because
 * analytics only runs on the production host names.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const puppeteer = require(
  process.env.CAPTCHA_TEST_PUPPETEER_MODULE || '../../speakwidebackend/node_modules/puppeteer'
);
const port = process.env.ANALYTICS_TEST_PORT || '14384';
const site = `http://speakwide.com:${port}`;
const chrome =
  process.env.CAPTCHA_TEST_CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const only = process.env.ANALYTICS_TEST_ONLY;
const cookieName = process.env.NEXT_APP_TOKEN_NAME || 'sw-token';
const roleCookie = `${process.env.NEXT_APP_PROJECT_NAME || 'SpeakWide'}-role`;

const person = { name: 'Jane Example', email: 'jane@example.com', phone: '2025550123' };
const recordId = '64b7f0c2a1b2c3d4e5f60718';
const secrets =
  /jane|example\.com|2025550123|123456789|Password123|SECRET|64b7f0c2a1b2c3d4e5f60718|knee surgery|asylum/i;

const captchaStub = `window.grecaptcha={ready:cb=>cb(),render:()=>0,execute:async()=>'t',reset(){}};`;
const stripeStub = `window.Stripe=function(){const el={mount(){},destroy(){},on(){},off(){},update(){},unmount(){}};
  return{elements:()=>({create:()=>el,getElement:()=>null,update(){},on(){},off(){}}),createToken(){},createPaymentMethod(){},confirmCardPayment(){},registerAppInfo(){},_registerWrapper(){},
  confirmPayment:async()=>window.__declineCard?{error:{message:'Card declined'}}:{paymentIntent:{id:'pi_SECRET',status:'succeeded'}}}};window.Stripe.version='clover';`;

const session = {
  _id: recordId,
  language_one: { _id: '1', language_display_name: 'English' },
  language_two: { _id: '2', language_display_name: 'Haitian Creole' },
  type: { _id: 't', title: 'Medical', expertise_display_name: 'Medical' },
  format: { _id: 'f', title: 'Video Remote' },
  start_date_time: '2027-01-05T15:00:00.000Z',
  end_date_time: '2027-01-05T16:00:00.000Z',
  details: 'knee surgery consent',
  client: { full_name: person.name, email: person.email, phone: person.phone },
  document: [],
};
const profile = {
  _id: 'u1',
  full_name: person.name,
  email: person.email,
  phone: person.phone,
  subscriptionDetails: { status: 'active', subscriptionId: 's1' },
};

const defaultApi = {
  '/language/list': [
    { _id: '1', language_display_name: 'English' },
    { _id: '2', language_display_name: 'Haitian Creole' },
  ],
  '/areaofexpertise/list': [{ _id: 'x1', expertise_display_name: 'Medical' }],
};

// Google's tag with the two GA4 settings this code requires (see README). Once they
// are saved in GA4 the downloaded tag already has them and this changes nothing.
const requiredSettings = source =>
  source
    .replace(/"vtp_(enableHistoryEvents|historyEvents|enableForm)":true/g, '"vtp_$1":false')
    .replace(/\{"function":"__ccd_em_form"/g, '{"function":"__ccd_em_form","vtp_off":true');
let gtagSource;

async function open(browser, { mobile = false, api = {}, cookies = [], beforeLoad } = {}) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport(
    mobile
      ? { width: 390, height: 844, isMobile: true, hasTouch: true }
      : { width: 1280, height: 900 }
  );
  if (cookies.length) await page.setCookie(...cookies.map(c => ({ ...c, url: site })));
  if (beforeLoad) await page.evaluateOnNewDocument(beforeLoad);
  const hits = [];
  const raw = [];
  const calls = [];
  // Clarity script requests, with the page address at that moment (Item 1)
  const clarity = [];
  const routes = { ...defaultApi, ...api };
  await page.setRequestInterception(true);
  page.on('request', req => {
    const url = req.url();
    const js = body => req.respond({ status: 200, contentType: 'application/javascript', body });
    if (/google-analytics|doubleclick|google\.com\/(ccm|pagead|as\/)/.test(url)) raw.push(url);
    if (url.includes('clarity.ms')) {
      clarity.push({ url, page: page.url() });
      return req.respond({ status: 200, contentType: 'application/javascript', body: '' });
    }
    if (/\/g\/collect/.test(url)) {
      raw.push(decodeURIComponent(url) + ' ' + decodeURIComponent(req.postData() || ''));
      const shared = Object.fromEntries(new URL(url).searchParams);
      const lines = (req.postData() || '').split('\n').filter(Boolean);
      (lines.length ? lines : ['']).forEach(line =>
        hits.push({ ...shared, ...Object.fromEntries(new URLSearchParams(line)) })
      );
      return req.respond({ status: 204, body: '' });
    }
    if (url.includes('googletagmanager.com/gtag/js')) return js(gtagSource);
    if (url.includes('recaptcha/api.js')) return js(captchaStub);
    if (url.includes('js.stripe.com')) return js(stripeStub);
    if (url.startsWith('http://localhost:14500/')) {
      const headers = {
        'access-control-allow-origin': '*',
        'access-control-allow-headers': '*',
        'access-control-allow-methods': '*',
      };
      if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers });
      const key = Object.keys(routes).find(k => url.includes(k));
      calls.push(url);
      let reply = key ? routes[key] : [];
      if (typeof reply === 'function') reply = reply(calls.filter(c => c.includes(key)).length);
      const status = reply?.httpStatus || 200;
      return req.respond({
        status,
        headers,
        contentType: 'application/json',
        body: JSON.stringify(
          status >= 400
            ? { status, message: reply?.message || 'Rejected', data: reply?.data }
            : { status, message: 'ok', token: 'SECRET-jwt', data: reply }
        ),
      });
    }
    if (/^(data|blob):/.test(url) || url.includes(`:${port}/`)) return req.continue();
    return req.abort();
  });
  const names = () => hits.map(h => h.en);
  return {
    page,
    hits,
    raw,
    calls,
    clarity,
    names,
    count: name => names().filter(n => n === name).length,
    find: name => hits.find(h => h.en === name),
    goto: path => page.goto(site + path, { waitUntil: 'domcontentloaded' }),
    /** GA4 batches for a few seconds; hiding the page makes it send now. */
    async flush() {
      await new Promise(r => setTimeout(r, 1200));
      await page.evaluate(() => {
        window.dispatchEvent(new Event('pagehide'));
      });
      await new Promise(r => setTimeout(r, 5500));
    },
    close: () => context.close(),
  };
}

async function click(page, text, selector = 'button') {
  // Find and click in one step: lists re-render between two separate steps
  await page.waitForFunction(
    (t, s) => {
      const match = [...document.querySelectorAll(s)].find(
        el => el.textContent.trim() === t && !el.disabled
      );
      match?.click();
      return Boolean(match);
    },
    { timeout: 15000 },
    text,
    selector
  );
}

async function type(page, placeholder, value) {
  const selector = `input[placeholder="${placeholder}"]`;
  await page.waitForSelector(selector, { visible: true, timeout: 15000 });
  await page.type(selector, value);
}

const signedIn = role => [
  { name: cookieName, value: 'SECRET-jwt' },
  { name: roleCookie, value: role },
];

async function signUp(t, role, extra = '') {
  await t.goto(`/auth/sign-up/?type=${role}${extra}`);
  await fillSignUp(t);
}
async function fillSignUp(t) {
  await type(t.page, 'Enter your name', person.name);
  await type(t.page, 'Enter your email', person.email);
  await type(t.page, 'Enter your phone number', person.phone);
  await type(t.page, 'Enter your password', 'Password123!');
  await type(t.page, 'Re-Enter your password', 'Password123!');
  await click(t.page, 'Continue');
  await t.page.waitForSelector('[role="dialog"] input[type="checkbox"]');
  await t.page.click('[role="dialog"] input[type="checkbox"]');
  await click(t.page, 'Continue', '[role="dialog"] button');
}

async function logIn(t, role) {
  await t.goto(`/auth/login/?type=${role}`);
  await t.page.waitForSelector('input[type="password"]', { visible: true });
  await new Promise(r => setTimeout(r, 500));
  await t.page.evaluate(() => {
    // Headless Chrome never answers the notification prompt
    if ('Notification' in window)
      Object.defineProperty(Notification, 'permission', { get: () => 'denied' });
  });
  const inputs = await t.page.$$('form input:not([type="checkbox"])');
  for (const input of inputs) {
    if (!(await input.isVisible())) continue;
    const isPassword = await input.evaluate(el => el.type === 'password');
    await input.type(isPassword ? 'Password123!' : person.email);
    if (isPassword) {
      await t.page.keyboard.press('Enter');
      break;
    }
  }
}

const signUpReply = { token: 'SECRET-onboard', user: { has_sms_consent: true } };
const onArticle = '/insights/test-article/';

const tests = {
  async 'client registration: once, on success, with source'(browser, mobile) {
    const t = await open(browser, { mobile, api: { '/user/signup-web': signUpReply } });
    await signUp(t, 'organization', '&sharingId=SECRET-invite');
    await t.page.waitForFunction(() => location.pathname.includes('verify-otp'));
    await t.flush();
    assert.equal(t.count('client_registration_completed'), 1, t.names().join());
    assert.equal(t.count('sign_up'), 1);
    const hit = t.find('client_registration_completed');
    assert.equal(hit['ep.user_type'], 'client');
    assert.equal(hit['ep.registration_source'], 'invitation');
    return t;
  },
  async 'client registration: rejected by the API is not counted'(browser, mobile) {
    const t = await open(browser, { mobile, api: { '/user/signup-web': { httpStatus: 400 } } });
    await signUp(t, 'organization');
    await new Promise(r => setTimeout(r, 1000));
    await t.flush();
    assert.ok(
      t.calls.some(c => c.includes('/user/signup-web')),
      'API was called'
    );
    assert.equal(t.count('client_registration_completed') + t.count('sign_up'), 0);
    return t;
  },
  async 'interpreter registration: once'(browser, mobile) {
    const t = await open(browser, { mobile, api: { '/interpreter/signup/v2': signUpReply } });
    await signUp(t, 'interpreter');
    await t.page.waitForFunction(() => location.pathname.includes('/interpreter/onboard'));
    await t.flush();
    assert.equal(t.count('interpreter_registration_completed'), 1);
    assert.equal(t.count('client_registration_completed'), 0);
    return t;
  },
  async 'interpreter application: once, without its SSN or documents'(browser, mobile) {
    const t = await open(browser, {
      mobile,
      cookies: [
        { name: `${cookieName}-onboard`, value: 'SECRET-onboard' },
        { name: roleCookie, value: 'interpreter' },
      ],
      api: { '/interpreter/update-profile': { ok: true }, '/interpreter/profile': profile },
    });
    await t.goto('/interpreter/onboard/add-profile-details/');
    await type(t.page, 'Enter your social security number', '123456789');
    for (const [placeholder, option] of [
      ['Select your skills', 'Medical'],
      ['Select your languages', 'Haitian Creole'],
    ]) {
      await t.page.click(`textarea[placeholder="${placeholder}"]`).catch(async () => {
        // The languages box loses its placeholder once English is preselected
        await (await t.page.$$('textarea[role="combobox"]'))[1].click();
      });
      await click(t.page, option, '[role="option"]');
      await t.page.keyboard.press('Tab');
      await t.page.waitForFunction(() => !document.querySelector('[role="listbox"]'));
    }
    await type(t.page, 'Enter your address', '1 SECRET Street, Miami');
    await pick(t.page, 'Select Gender', 'Female');
    await t.page.type('[placeholder^="Write a brief description"]', 'SECRET bio');
    const file = `${os.tmpdir()}/sw-analytics-test.pdf`;
    fs.writeFileSync(file, '%PDF-1.4 test');
    const uploads = await t.page.$$('input[type="file"]');
    for (const input of uploads.slice(-2)) await input.uploadFile(file);
    await new Promise(r => setTimeout(r, 500));
    await t.page.evaluate(() => document.querySelector('form button[type="submit"]').click());
    await t.page.waitForSelector('[role="dialog"]');
    await t.flush();
    assert.ok(
      t.calls.some(c => c.includes('/interpreter/update-profile')),
      'API was called'
    );
    assert.equal(t.count('interpreter_application_submitted'), 1);
    return t;
  },
  async 'login: client, active'(browser, mobile) {
    const user = {
      ...profile,
      isEmailOtpVerified: true,
      isPhoneOtpVerified: true,
      isBusinessAdded: true,
    };
    const t = await open(browser, { mobile, api: { '/user/signin': user } });
    await logIn(t, 'organization');
    await t.page.waitForFunction(() => location.pathname.includes('/user/'));
    await t.flush();
    assert.equal(t.count('login_success'), 1);
    assert.equal(t.find('login_success')['ep.user_type'], 'client');
    return t;
  },
  async 'login: interpreter with setup steps left'(browser, mobile) {
    const t = await open(browser, { mobile, api: { '/interpreter/signin': { _id: recordId } } });
    await logIn(t, 'interpreter');
    await t.page.waitForFunction(() => location.pathname.includes('/onboard/'));
    await t.flush();
    assert.equal(t.count('login_success'), 1);
    assert.equal(t.find('login_success')['ep.account_state'], 'onboarding');
    return t;
  },
  async 'login: wrong password is not counted'(browser, mobile) {
    const t = await open(browser, { mobile, api: { '/user/signin': { httpStatus: 400 } } });
    await logIn(t, 'organization');
    await new Promise(r => setTimeout(r, 1000));
    await t.flush();
    assert.ok(
      t.calls.some(c => c.includes('/user/signin')),
      'API was called'
    );
    assert.equal(t.count('login_success') + t.count('login'), 0);
    return t;
  },
  async 'company SSO: counted, and the token in the URL is not sent'(browser, mobile) {
    const t = await open(browser, { mobile });
    await t.goto('/sso/callback/?token=SECRET-jwt&refresh_token=SECRET-refresh');
    await t.page.waitForFunction(() => location.pathname.includes('/user/'));
    await t.flush();
    assert.equal(t.count('login_success'), 1);
    assert.equal(t.find('login_success')['ep.method'], 'sso');
    checkClarity(t);
    return t;
  },
  async 'company SSO: one-time code swapped, never sent to GA4 or Clarity'(browser, mobile) {
    const t = await open(browser, {
      mobile,
      api: { '/sso/exchange': { token: 'SECRET-jwt', userId: 'u1', name: person.name } },
    });
    await t.goto('/sso/callback/?code=SECRETcode0123');
    await t.page.waitForFunction(() => location.pathname.includes('/user/'));
    await t.flush();
    assert.ok(
      t.calls.some(c => c.includes('/sso/exchange')),
      'the code was swapped for the token'
    );
    assert.equal(t.count('login_success'), 1);
    checkClarity(t);
    assert.ok(t.clarity.length > 0, 'Clarity starts on the next page, whose address is clean');
    return t;
  },
  async 'referral inquiry: once, despite a double click'(browser, mobile) {
    const t = await open(browser, {
      mobile,
      api: { '/referral/create': { referralId: recordId } },
    });
    await submitReferral(t);
    await t.flush();
    assert.equal(t.count('business_inquiry_submitted'), 1);
    assert.equal(t.count('generate_lead'), 1);
    assert.equal(
      t.find('business_inquiry_submitted')['ep.interpretation_language'],
      'Haitian Creole'
    );
    assert.equal(t.find('business_inquiry_submitted')['ep.referral_source'], 'partner-a');
    return t;
  },
  async 'referral inquiry: API duplicate is not counted again'(browser, mobile) {
    const t = await open(browser, { mobile, api: { '/referral/create': { duplicate: true } } });
    await submitReferral(t);
    await t.flush();
    assert.equal(t.count('business_inquiry_submitted') + t.count('generate_lead'), 0);
    return t;
  },
  async 'request, invoiced client: counted on API success'(browser, mobile) {
    const t = await open(browser, {
      mobile,
      cookies: signedIn('user'),
      api: {
        ...requestApi,
        '/user/profile': { ...profile, billingMode: 'invoiced' },
        '/session/sso-request': { paymentBypassed: true },
      },
    });
    await requestInterpreter(t);
    await t.page.waitForFunction(() => !document.querySelector('[role="dialog"]'));
    await t.flush();
    checkRequest(t);
    return t;
  },
  async 'request, card client: not counted until paid'(browser, mobile) {
    const t = await open(browser, {
      mobile,
      cookies: signedIn('user'),
      beforeLoad: () => {
        window.__declineCard = true;
      },
      api: {
        ...requestApi,
        '/session/request': {
          clientSecret: 'pi_SECRET_secret_SECRET',
          paymentIntentId: 'pi_SECRET',
          amount: 85,
        },
        '/session/check-transaction-status': { payment_status: 'succeeded' },
      },
    });
    await requestInterpreter(t);
    await click(t.page, 'Confirm Payment');
    await new Promise(r => setTimeout(r, 800));
    await t.flush();
    assert.equal(t.count('interpreter_request_submitted'), 0, 'declined card must not count');
    await t.page.evaluate(() => {
      window.__declineCard = false;
    });
    await click(t.page, 'Confirm Payment');
    await t.page.waitForFunction(() => !document.querySelector('[role="dialog"]'));
    await t.flush();
    checkRequest(t);
    return t;
  },
  async 'request, bank client: still clearing is not called paid, not counted, no retry'(
    browser,
    mobile
  ) {
    const t = await open(browser, {
      mobile,
      cookies: signedIn('user'),
      api: {
        ...requestApi,
        '/session/request': {
          clientSecret: 'pi_SECRET_secret_SECRET',
          paymentIntentId: 'pi_SECRET',
          amount: 85,
        },
        '/session/check-transaction-status': {
          httpStatus: 402,
          message: 'Your bank payment is still processing.',
          data: { payment_status: 'processing' },
        },
      },
    });
    await requestInterpreter(t);
    await click(t.page, 'Confirm Payment');
    await t.page.waitForFunction(
      () => document.body.innerText.includes('Your bank payment is still processing.'),
      { timeout: 15000 }
    );
    await t.page.waitForFunction(() => !document.querySelector('[role="dialog"]'));
    const text = await t.page.evaluate(() => document.body.innerText);
    assert.ok(!/Payment successful|Session request successful/i.test(text), 'not called paid');
    await t.flush();
    assert.equal(t.count('interpreter_request_submitted'), 0, 'unpaid must not count');
    const checks = t.calls.filter(c => c.includes('/session/check-transaction-status'));
    assert.equal(checks.length, 1, 'a definite answer is not retried');
    return t;
  },
  async 'booking: accepted on the website is left to the server (not sent twice)'(browser, mobile) {
    const t = await open(browser, {
      mobile,
      cookies: signedIn('interpreter'),
      api: {
        '/interpreter/profile': profile,
        [`/session/details/${recordId}`]: session,
        [`/session/approve/${recordId}`]: { ok: true },
      },
    });
    await t.goto(`/interpreter/dashboard/?sessionDetail=${recordId}`);
    await click(t.page, 'Approve');
    await t.page.waitForFunction(() =>
      document.body.innerText.includes('Session request accepted successfully')
    );
    assert.ok(
      t.calls.some(c => c.includes(`/session/approve/${recordId}`)),
      'approve was called'
    );
    await t.flush();
    assert.equal(t.count('booking_completed'), 0, 'the server counts it');
    return t;
  },
  async 'article: view, scroll, engagement, links, then attribution'(browser, mobile) {
    const t = await open(browser, {
      mobile,
      api: { '/user/signup-web': signUpReply },
      beforeLoad: () => {
        // Run the 30-second engagement clock fast
        const real = window.setInterval;
        window.setInterval = (fn, ms, ...rest) => real(fn, ms === 1000 ? 20 : ms, ...rest);
      },
    });
    // Production renders in UTC and readers are in the US: dates must match, or React
    // rebuilds the page
    await t.page.emulateTimezone('America/New_York');
    const pageErrors = [];
    t.page.on('pageerror', e => pageErrors.push(e.message));
    await t.page.emulateCPUThrottling(4); // slow enough to count the view before the rebuild
    await t.goto(onArticle);
    await t.page.waitForSelector('[data-article-slug]');
    await new Promise(r => setTimeout(r, 3000));
    await t.page.emulateCPUThrottling(1);
    const shown = await t.page.$eval('[data-article-slug]', el => el.innerText);
    assert.ok(shown.includes('January 1, 2026'), 'article date is not shifted by timezone');
    assert.deepEqual(pageErrors, [], 'page is not rebuilt');
    assert.equal(t.count('article_scroll_depth'), 0, 'nothing before the reader scrolls');
    await t.page.evaluate(async () => {
      for (let y = 0; y <= document.body.scrollHeight; y += 300) {
        window.scrollTo(0, y);
        await new Promise(r => setTimeout(r, 30));
      }
    });
    await new Promise(r => setTimeout(r, 900));
    // Stay on the page so every link can be clicked
    await t.page.evaluate(() => {
      const stop = e => e.preventDefault();
      window.addEventListener('click', stop, true);
      document
        .querySelectorAll('[data-article-slug] a')
        .forEach(a => !a.getAttribute('href').includes('sign-up') && a.click());
      window.removeEventListener('click', stop, true);
    });
    await t.page.evaluate(() =>
      [...document.querySelectorAll('[data-article-slug] a')]
        .find(a => a.getAttribute('href').includes('sign-up'))
        .click()
    );
    await t.page.waitForFunction(() => location.pathname.includes('/auth/sign-up'));
    await fillSignUp(t);
    await t.page.waitForFunction(() => location.pathname.includes('verify-otp'));
    await t.flush();
    assert.equal(t.count('article_viewed'), 1);
    assert.equal(t.count('article_engaged'), 1);
    assert.deepEqual(
      t.hits.filter(h => h.en === 'article_scroll_depth').map(h => h['epn.percent_scrolled']),
      ['25', '50', '75', '100']
    );
    assert.deepEqual(
      t.hits
        .filter(h => h.en === 'article_cta_clicked')
        .map(h => h['ep.cta_type'])
        .sort(),
      ['book_demo', 'contact', 'registration', 'request_interpreter']
    );
    assert.equal(t.count('related_article_clicked'), 1);
    assert.equal(t.count('resource_downloaded'), 1);
    assert.equal(t.count('contact_clicked'), 1);
    const registration = t.find('client_registration_completed');
    assert.equal(registration['ep.article_slug'], 'test-article');
    assert.equal(registration['ep.registration_source'], 'insights_article');
    assert.equal(registration['ep.cta_location'], 'article');
    return t;
  },
  async 'home page: store and phone links, one page view per page'(browser, mobile) {
    const t = await open(browser, { mobile });
    await t.goto('/');
    await t.page.waitForSelector('.sw-store-badge');
    assert.deepEqual(
      await t.page.$$eval('.sw-store-badge:not(.web-badge)', links => links.map(a => a.href)),
      [
        'https://apps.apple.com/us/app/speakwide-client/id6756369423',
        'https://play.google.com/store/apps/details?id=com.speakwideuser',
      ]
    );
    await new Promise(r => setTimeout(r, 1500));
    await t.page.evaluate(() => {
      const stop = e => e.preventDefault();
      window.addEventListener('click', stop, true);
      document.querySelectorAll('.sw-store-badge').forEach(a => a.click());
      document.querySelector('a[href^="tel:"]').click();
      window.removeEventListener('click', stop, true);
      document.querySelector('.sw-nav-actions a[href*="sign-up"]').click();
    });
    await t.page.waitForFunction(() => location.pathname.includes('/auth/sign-up'));
    await new Promise(r => setTimeout(r, 1500));
    await t.page.goBack();
    await t.page.waitForSelector('.sw-store-badge');
    await t.flush();
    assert.equal(t.count('app_download_clicked'), 2);
    assert.equal(t.count('contact_clicked'), 1);
    assert.deepEqual(
      t.hits
        .filter(h => h.en === 'page_view')
        .map(h => `${new URL(h.dl).pathname} ${h['ep.site_section']}`),
      ['/ marketing', '/auth/sign-up/ registration_onboarding', '/ marketing']
    );
    return t;
  },
  async 'staging and localhost send nothing'(browser, mobile) {
    const t = await open(browser, { mobile });
    await t.page.goto(`http://localhost:${port}/`, { waitUntil: 'load' });
    await new Promise(r => setTimeout(r, 1500));
    assert.equal(t.hits.length, 0);
    assert.equal(await t.page.evaluate(() => typeof window.gtag), 'undefined');
    return t;
  },
};

/** Clarity records page addresses: it must never start on the SSO callback page (Item 1). */
function checkClarity(t) {
  assert.ok(
    t.clarity.every(c => !c.page.includes('/sso/callback') && !/SECRET/.test(c.url + c.page)),
    `Clarity loaded on the SSO callback page: ${JSON.stringify(t.clarity)}`
  );
}

async function submitReferral(t) {
  await t.goto(`/referral/?source=partner-a&email=${person.email}`);
  await t.page.waitForSelector('input[autocomplete="name"]');
  await new Promise(r => setTimeout(r, 500));
  await t.page.type('input[autocomplete="name"]', person.name);
  await t.page.type('input[autocomplete="email"]', person.email);
  await t.page.type('input[autocomplete="tel"]', person.phone);
  await t.page.click('input[role="combobox"]');
  await click(t.page, 'Haitian Creole', '[role="option"]');
  await t.page.evaluate(() => {
    const b = document.querySelector('button[type="submit"]');
    b.click();
    b.click();
  });
  await t.page.waitForFunction(() => document.body.innerText.includes('Thank You'));
}

const requestApi = {
  '/user/createSetupIntent': { clientSecret: 'seti_SECRET_secret_SECRET' },
  '/user/listCard': {
    data: [
      { id: 'pm_SECRET', isDefault: true, card: { last4: '4242', exp_month: 1, exp_year: 2030 } },
    ],
  },
  '/user/profile': profile,
  '/pricing': [{ price: 85, sessionformatDetails: { _id: 'f1', title: 'Video Remote' } }],
};

/** Opens the select showing `placeholder` and picks the option starting with `option`. */
async function pick(page, field, option) {
  const step = async (what, fn) =>
    page.waitForFunction(fn, { timeout: 15000 }, field, option).catch(() => {
      throw new Error(`select "${field}": could not ${what} "${option}"`);
    });
  await step('open the list for', name => {
    const box =
      document
        .querySelector(`input[name="${name}"]`)
        ?.parentElement.querySelector('[role="combobox"]') ||
      [...document.querySelectorAll('div[role="combobox"]')].find(
        el => el.textContent.trim() === name
      );
    box?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }));
    return Boolean(box);
  });
  await step('choose', (name, text) => {
    const match = [...document.querySelectorAll('[role="listbox"] [role="option"]')].find(el =>
      el.textContent.trim().startsWith(text)
    );
    match?.click();
    return Boolean(match);
  });
  await page.waitForFunction(() => !document.querySelector('[role="listbox"]'));
}

async function requestInterpreter(t) {
  await t.goto('/user/dashboard/request-session/');
  await t.page.waitForSelector('input[role="combobox"]');
  await new Promise(r => setTimeout(r, 1500));
  for (const [i, label] of ['English', 'Haitian Creole'].entries()) {
    await (await t.page.$$('input[role="combobox"]'))[i].click();
    await click(t.page, label, '[role="option"]');
  }
  await click(t.page, 'Request a Session');
  await t.page.waitForSelector('[role="dialog"] form');
  await pick(t.page, 'sessionType', 'Medical');
  await pick(t.page, 'interpreterType', 'Qualified');
  await pick(t.page, 'sessionFormat', 'Video Remote');
  await pick(t.page, 'preferredGender', 'Female');
  await t.page.type('textarea[name="sessionDetails"]', 'knee surgery');
  await t.page.evaluate(() => {
    const boxes = document.querySelectorAll('[role="dialog"] input[type="checkbox"]');
    boxes[boxes.length - 1].click();
  });
  await t.page.evaluate(() =>
    document.querySelector('[role="dialog"] button[type="submit"]').click()
  );
}

function checkRequest(t) {
  assert.equal(t.count('interpreter_request_submitted'), 1, t.names().join());
  const hit = t.find('interpreter_request_submitted');
  assert.equal(hit['ep.service_type'], 'VRI');
  assert.equal(hit['ep.interpretation_language'], 'Haitian Creole');
  assert.equal(hit['ep.industry'], 'healthcare');
  assert.equal(hit['ep.site_section'], 'booking');
}

/** Applied to every scenario. */
function checkPrivacy(t) {
  t.raw.forEach(hit => assert.doesNotMatch(hit, secrets, 'personal or secret data in a GA4 hit'));
  t.hits.forEach(hit => assert.equal(hit.em, undefined, 'hashed user data in a GA4 hit'));
}

(async () => {
  const response = await fetch('https://www.googletagmanager.com/gtag/js?id=G-ZMGPKCG72S');
  gtagSource = requiredSettings(await response.text());
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: [
      '--host-resolver-rules=MAP speakwide.com 127.0.0.1, MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1',
    ],
  });
  const queue = Object.entries(tests)
    .filter(([name]) => !only || name.includes(only))
    .flatMap(([name, run]) => [
      [`desktop  ${name}`, run, false],
      [`mobile   ${name}`, run, true],
    ]);
  let failed = 0;
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const [name, run, mobile] = job;
      try {
        const t = await run(browser, mobile);
        checkPrivacy(t);
        console.info(`PASS ${name}`);
        await t.close();
      } catch (error) {
        failed += 1;
        console.error(`FAIL ${name}\n     ${String(error.message).slice(0, 700)}`);
      }
    }
  };
  // Six pages at a time keeps the run near a minute without starving timers
  await Promise.all(Array.from({ length: 6 }, worker));
  await browser.close();
  console.info(failed ? `${failed} failed` : 'All analytics checks passed');
  process.exit(failed ? 1 : 0);
})();
