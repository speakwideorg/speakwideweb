const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const ts = require('typescript');

// Exercise the production TypeScript helper without installing another test runner.
function fixture({ api, scriptFails = false, timeout = 10000 } = {}) {
  const nodes = [];
  const scripts = [];
  const makeNode = tag => ({
    tag,
    events: {},
    addEventListener(event, cb) {
      this.events[event] = cb;
    },
    remove() {
      const index = nodes.indexOf(this);
      if (index >= 0) nodes.splice(index, 1);
    },
  });
  const document = {
    createElement: makeNode,
    getElementById: id => nodes.find(node => node.id === id),
    body: {
      appendChild(node) {
        nodes.push(node);
      },
    },
    head: {
      appendChild(node) {
        nodes.push(node);
        scripts.push(node);
        queueMicrotask(() => {
          if (scriptFails) node.events.error();
          else {
            window.grecaptcha = api;
            node.events.load();
          }
        });
      },
    },
  };
  const window = {};
  const testModule = { exports: {} };
  const code = ts.transpileModule(
    fs.readFileSync(path.join(__dirname, '../lib/functions/recaptcha.lib.ts'), 'utf8'),
    {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    }
  ).outputText;
  vm.runInNewContext(code, {
    module: testModule,
    exports: testModule.exports,
    window,
    document,
    process: { env: { NEXT_PUBLIC_RECAPTCHA_SITE_KEY: 'v3-site-key' } },
    setTimeout: (cb, ms) => setTimeout(cb, ms === 10000 ? timeout : ms),
    clearTimeout,
    Date,
    Promise,
    Error,
    Number,
  });
  return { helper: testModule.exports, nodes, scripts, window };
}
function fakeApi(overrides = {}) {
  return {
    ready: cb => cb(),
    render: () => 42,
    execute: async () => 'valid-token',
    reset: () => {},
    ...overrides,
  };
}

test('loads one explicit script shared by simultaneous consumers', async () => {
  const api = fakeApi();
  const { helper, scripts } = fixture({ api });
  const [first, second] = await Promise.all([helper.loadRecaptcha(), helper.loadRecaptcha()]);
  assert.equal(first, api);
  assert.equal(second, api);
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].src, 'https://www.google.com/recaptcha/api.js?render=explicit');
});

test('failed script is removed and a subsequent load can retry', async () => {
  const { helper, scripts, nodes } = fixture({ scriptFails: true });
  await assert.rejects(helper.loadRecaptcha());
  assert.equal(nodes.length, 0);
  await assert.rejects(helper.loadRecaptcha());
  assert.equal(scripts.length, 2);
});

test('v3 executes its rendered widget ID with the exact expected action', async () => {
  let executed;
  let reset;
  const { helper, nodes } = fixture({
    api: fakeApi({
      execute: async (id, options) => {
        executed = { id, action: options.action };
        return 'v3-token';
      },
      reset: id => {
        reset = id;
      },
    }),
  });
  const events = [];
  assert.equal(
    await helper.getRecaptchaV3Token('interpreter_signup', event => events.push(event)),
    'v3-token'
  );
  assert.deepEqual(events, ['token_generation_started', 'token_generated']);
  assert.deepEqual(executed, { id: 42, action: 'interpreter_signup' });
  assert.equal(reset, 42);
  assert.equal(nodes.filter(node => node.tag === 'div').length, 0);
});

test('v3 execution failure returns null for direct v2 fallback and cleans its widget', async () => {
  const { helper, nodes } = fixture({
    api: fakeApi({
      execute: async () => {
        throw Error('unavailable');
      },
    }),
  });
  const events = [];
  assert.equal(await helper.getRecaptchaV3Token('user_signup', event => events.push(event)), null);
  assert.deepEqual(events, ['token_generation_started', 'token_generation_failed']);
  assert.equal(nodes.filter(node => node.tag === 'div').length, 0);
});

test('v3 execution timeout returns null and ignores late token completion', async () => {
  let complete;
  const { helper, nodes } = fixture({
    timeout: 10,
    api: fakeApi({
      execute: () =>
        new Promise(resolve => {
          complete = resolve;
        }),
    }),
  });
  const events = [];
  assert.equal(await helper.getRecaptchaV3Token('user_signup', event => events.push(event)), null);
  assert.deepEqual(events, ['token_generation_started', 'token_generation_timed_out']);
  assert.equal(nodes.filter(node => node.tag === 'div').length, 0);
  complete('late-token');
});

test('only the exact 403 challenge contract triggers fallback', () => {
  const { helper } = fixture();
  assert.equal(
    helper.isCaptchaChallenge({
      response: { status: 403, data: { code: 'RECAPTCHA_V2_REQUIRED' } },
    }),
    true
  );
  assert.equal(
    helper.isCaptchaChallenge({
      response: { status: 403, data: { message: 'Account already exists' } },
    }),
    false
  );
  assert.equal(
    helper.isCaptchaChallenge({
      response: { status: 500, data: { code: 'RECAPTCHA_V2_REQUIRED' } },
    }),
    false
  );
  assert.equal(helper.isCaptchaChallenge(null), false);
});

test('Retry-After supports seconds, HTTP dates and a conservative missing-header default', () => {
  const { helper } = fixture();
  assert.equal(helper.retryAfterSeconds('12'), 12);
  assert.equal(helper.retryAfterSeconds(undefined), 60);
  assert.equal(helper.retryAfterSeconds('invalid'), 60);
  assert.equal(helper.retryAfterSeconds('0'), 1);
  const seconds = helper.retryAfterSeconds(new Date(Date.now() + 30000).toUTCString());
  assert.ok(seconds >= 29 && seconds <= 30);
});
