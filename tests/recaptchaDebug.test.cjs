const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const ts = require('typescript');
const source = fs.readFileSync(
  path.join(__dirname, '../lib/functions/recaptchaDebug.lib.ts'),
  'utf8'
);

function runLogger(code, { debug, browser = true, throws = false } = {}) {
  const logs = [];
  const testModule = { exports: {} };
  const context = {
    exports: testModule.exports,
    module: testModule,
    process: { env: { NEXT_PUBLIC_RECAPTCHA_DEBUG: debug } },
    console: {
      info: (...args) => {
        if (throws) throw Error('console unavailable');
        logs.push(args);
      },
    },
  };
  if (browser) context.window = {};
  vm.runInNewContext(code, context);
  return { log: testModule.exports.logCaptcha, logs };
}
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const entry = {
  role: 'organization',
  attemptId: 1,
  version: 'v3',
  event: 'accepted',
  outcome: 'accepted',
  httpStatus: 200,
};

test('CAPTCHA logger defaults to off and is browser-only', () => {
  for (const options of [
    {},
    { debug: 'false' },
    { debug: 'TRUE' },
    { debug: 'true', browser: false },
  ]) {
    const { log, logs } = runLogger(code, options);
    log(entry);
    assert.equal(logs.length, 0);
  }
});

test('enabled logger emits only explicitly selected metadata for both roles', () => {
  const { log, logs } = runLogger(code, { debug: 'true' });
  for (const role of ['organization', 'interpreter'])
    log({
      ...entry,
      role,
      token: 'sensitive-token',
      secret: 'sensitive-secret',
      password: 'sensitive-password',
      payload: { email: 'private@example.com' },
      error: new Error('private error data'),
    });
  assert.equal(logs.length, 2);
  assert.equal(logs[0][0], '[reCAPTCHA]');
  assert.equal(logs[0][1].role, 'organization');
  assert.equal(logs[1][1].role, 'interpreter');
  assert.equal(logs[0][1].attemptId, 1);
  assert.equal(logs[0][1].outcome, 'accepted');
  assert.doesNotMatch(JSON.stringify(logs), /sensitive|private|password|payload|token|secret/);
});

test('console failure cannot interrupt registration', () => {
  const { log } = runLogger(code, { debug: 'true', throws: true });
  assert.doesNotThrow(() => log(entry));
});

test('Next production removeConsole preserves the opt-in logger and removes ordinary calls', async () => {
  const { transform } = require('next/dist/build/swc');
  const result = await transform(source + "\nconsole.info('ordinary-console-call');", {
    filename: 'recaptchaDebug.lib.ts',
    jsc: { parser: { syntax: 'typescript' }, target: 'es2020' },
    module: { type: 'commonjs' },
    removeConsole: true,
  });
  assert.doesNotMatch(result.code, /ordinary-console-call/);
  const enabled = runLogger(result.code, { debug: 'true' });
  enabled.log(entry);
  assert.equal(enabled.logs.length, 1);
  const disabled = runLogger(result.code, {});
  disabled.log(entry);
  assert.equal(disabled.logs.length, 0);
});
