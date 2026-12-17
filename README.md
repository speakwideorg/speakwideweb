# Pending work

1. Implement event emitter for toastify ( notistack ) with axios
2. implement event emitter for logout
3. implement remeber me for login
4. axiosInstance setup with error handling and token refresh functionality
5. server side redux setup

# Example project

1. Heap up
2. compsheet

# reCAPTCHA (Signup)

Registration submits v3 first. When the backend returns HTTP 403 with `code: RECAPTCHA_V2_REQUIRED`,
the form shows a checkbox and automatically retries with a newly solved v2 token. Browser-side v3
failure also opens the checkbox. Validated registration details stay in memory through both
requests.

Web build configuration (public site keys, never secrets):

- `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`: existing v3 site key.
- `NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY`: separate v2 checkbox site key.

Backend configuration:

- `RECAPTCHA_SECRET_KEY`: existing v3 secret.
- `RECAPTCHA_SECRET_KEY_V2`: separate v2 secret (this is the deployment variable).
- `RECAPTCHA_ALLOWED_HOSTNAMES`: exact permitted web and mobile challenge hostnames.

Both Google key configurations must permit the real challenge hostnames. Deploy backend
configuration first, then rebuild the web app with the public keys. Existing v3 clients remain
compatible. Both registration attempts count toward the existing three requests per minute; clients
honor `Retry-After`.

## Interpreter app handoff

The React Native repository is not part of this workspace. It must still implement the native modal,
saga/state transitions, and request typing described below. The web side of the native bridge is
available at `/captcha/mobile/`.

Set app `RECAPTCHA_V2_PAGE_URL` to the deployed HTTPS URL for that route. Open it in the existing
WebView with `?attemptId=<unique-per-modal-session-id>` (1–128 letters, digits, underscores or
hyphens). Do not include registration fields, passwords, access tokens or secrets in the URL or
WebView. The page uses the web build's v2 public key; an additional app v2 key is not needed for
this hosted flow.

Bridge messages are JSON sent through `window.ReactNativeWebView.postMessage`:

```json
{"version":1,"attemptId":"unique-session-id","type":"ready"}
{"version":1,"attemptId":"unique-session-id","type":"solved","token":"google-token"}
{"version":1,"attemptId":"unique-session-id","type":"expired"}
{"version":1,"attemptId":"unique-session-id","type":"error","message":"Retry verification"}
```

Native requirements:

- Correct existing v3 action to `interpreter_signup`.
- Capture the validated registration payload in screen memory. Exclude it from persisted Redux state
  and logging. Do not pass credentials through persisted actions.
- Handle `403 / RECAPTCHA_V2_REQUIRED` as `createAccountV2Required`, not a failure toast, in both
  Axios and the registration saga. Also open v2 after ten seconds without a v3 token. Do not retry
  ambiguous account-request timeouts automatically.
- Use a full-screen safe-area modal with the existing WebView. Validate HTTPS origin and pathname
  against `RECAPTCHA_V2_PAGE_URL`, message version/type, a nonempty token of at most 8192
  characters, and the active `attemptId`. Accept a solved token once per session; ignore duplicate
  and stale messages. Allow Google's challenge resources/frames while preventing unrelated top-level
  navigation.
- On `solved`, submit the original payload to `/api/interpreter/signup/v2` with `recaptchaToken` and
  `recaptchaVersion: "v2"`. Keep existing onboarding success handling, run it once, and disable
  cancellation while the request is in flight.
- Discard consumed tokens. If verification fails, reopen with a new session ID. On `429`, display
  the `Retry-After` countdown before opening a fresh challenge.
- Android Back/dismissal preserves the form. Backgrounding invalidates the active session; reload
  with a fresh ID on resume. Never navigate to onboarding from a WebView message alone; wait for
  registration API success.
- Test real checkbox and image challenges on both Android and iOS before release, including small
  screens, rotation, cancellation, app resume and poor connectivity.

No app changes or on-device validation have been performed in this workspace.

## CAPTCHA checks

Run `npm run test:captcha` for the helper regression tests, then run `npm run check-types` and
`npm run build` for the normal project checks.

The mocked browser regression suite covers both signup forms, automatic retries, consent/invitation
preservation, cancellation, expiration, cooldown, duplicate callbacks and the mobile bridge. It
needs Chrome and the sibling backend's existing Puppeteer installation; no real Google verification
or account creation is performed.

Start a separate development server with test keys (restart if changing build env):

```sh
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=test-v3-site-key NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY=test-v2-site-key npm run dev
```

In another terminal, run `npm run test:captcha:browser`. Optional overrides: `CAPTCHA_TEST_ORIGIN`
for the local server URL, `CAPTCHA_TEST_PUPPETEER_MODULE` for Puppeteer's module path, and
`CAPTCHA_TEST_CHROME` for the browser executable. These mocked checks do not replace actual Google
challenge tests on web and devices.

## Browser CAPTCHA debug logs

For either Organization or Interpreter signup, set `NEXT_PUBLIC_RECAPTCHA_DEBUG=true` in the web
build environment and restart development or rebuild/redeploy production. Open DevTools → Console,
enable Info messages, and filter by `[reCAPTCHA]`. Logging is off unless the value is exactly
`true`; remove it or set `false` and rebuild when finished. This flag changes logging only, not
CAPTCHA validation or thresholds.

Entries include role, attempt ID, version and event. Follow `token_generation_started` →
`token_generated` → `submitted` → `accepted`, or v3 `rejected` → v2 `requested` → `widget_ready` →
`token_generated` → `submitted` → `accepted`/`rejected`. A generated token means the client check
completed; only backend registration success is logged as accepted. Validation errors, rate limiting
and network failures have `outcome: unknown` because they do not establish the CAPTCHA result.
Google scores remain backend-only. Logs never include registration details, passwords, secrets or
CAPTCHA tokens. The dedicated logger survives production console stripping; other application
console calls keep their existing build behavior.

To assert console event order in the browser regression suite, start the development server with
`NEXT_PUBLIC_RECAPTCHA_DEBUG=true` as well as the two test site keys, then run
`CAPTCHA_TEST_DEBUG=true npm run test:captcha:browser`.
