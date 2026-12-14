import assert from 'node:assert/strict';
import handler, { escapeHtml, resetContactRateLimit } from '../api/contact.ts';

function mockReq(overrides = {}) {
  return {
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.10' },
    body: {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      message: 'Hello Yogesh, testing the portfolio contact endpoint.',
      website: '',
    },
    ...overrides,
  };
}

function runHandler(req) {
  return new Promise((resolve) => {
    let statusCode = 200;
    const res = {
      status(code) {
        statusCode = code;
        return res;
      },
      json(payload) {
        resolve({ status: statusCode, body: payload });
      },
    };
    handler(req, res);
  });
}

const origFetch = globalThis.fetch;
const origEnv = { ...process.env };

try {
  // 1. Missing env -> 503 not_configured
  delete process.env.RESEND_API_KEY;
  delete process.env.CONTACT_TO_EMAIL;
  delete process.env.CONTACT_FROM_EMAIL;
  resetContactRateLimit();
  const missingEnv = await runHandler(mockReq());
  assert.equal(missingEnv.status, 503);
  assert.deepEqual(missingEnv.body, { ok: false, error: 'not_configured' });

  // Configure mock env
  process.env.RESEND_API_KEY = 're_test_dummy_key_123456789012345';
  process.env.CONTACT_TO_EMAIL = 'owner@example.com';
  process.env.CONTACT_FROM_EMAIL = 'Portfolio <onboarding@resend.dev>';

  // 2. Success + HTML escaping check
  let capturedResendBody = null;
  globalThis.fetch = async (_url, init) => {
    capturedResendBody = JSON.parse(init.body);
    return new Response(JSON.stringify({ id: 'email_123' }), { status: 200 });
  };
  resetContactRateLimit();
  const okRes = await runHandler(
    mockReq({
      body: {
        name: 'Ada <script>alert(1)</script>',
        email: 'ada@example.com',
        message: 'Testing <b>HTML</b> & "quotes" escaping!',
        website: '',
      },
    }),
  );
  assert.equal(okRes.status, 200);
  assert.deepEqual(okRes.body, { ok: true });
  assert.ok(capturedResendBody.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(capturedResendBody.html.includes('&lt;b&gt;HTML&lt;/b&gt; &amp; &quot;quotes&quot;'));
  assert.equal(escapeHtml(`<a href="'x'">&`), '&lt;a href=&quot;&#39;x&#39;&quot;&gt;&amp;');

  // 3. Invalid email -> 400
  resetContactRateLimit();
  const badEmail = await runHandler(
    mockReq({
      body: { name: 'Ada', email: 'not-an-email', message: 'Valid message length here.' },
    }),
  );
  assert.equal(badEmail.status, 400);
  assert.equal(badEmail.body.ok, false);

  // 4. Honeypot -> 200 silent without calling fetch
  let fetchCalled = false;
  globalThis.fetch = async () => {
    fetchCalled = true;
    return new Response('{}', { status: 200 });
  };
  resetContactRateLimit();
  const honeypot = await runHandler(
    mockReq({
      body: { name: 'Bot', email: 'bot@example.com', message: 'Spam message here', website: 'http://spam.test' },
    }),
  );
  assert.equal(honeypot.status, 200);
  assert.equal(fetchCalled, false);

  // 5. Oversize (>5KB) -> 413
  resetContactRateLimit();
  const oversize = await runHandler(
    mockReq({
      body: { name: 'Ada', email: 'ada@example.com', message: 'x'.repeat(6000) },
    }),
  );
  assert.equal(oversize.status, 413);

  // 6. Rate limit (5/hr) -> 6th request gets 429
  globalThis.fetch = async () => new Response(JSON.stringify({ id: 'ok' }), { status: 200 });
  resetContactRateLimit();
  for (let i = 0; i < 5; i++) {
    const r = await runHandler(mockReq());
    assert.equal(r.status, 200);
  }
  const limited = await runHandler(mockReq());
  assert.equal(limited.status, 429);

  // 7. Resend failure -> 502 (no raw Resend error leaked)
  globalThis.fetch = async () => new Response('{"message":"Secret internal error"}', { status: 500 });
  resetContactRateLimit();
  const failRes = await runHandler(mockReq());
  assert.equal(failRes.status, 502);
  assert.equal(failRes.body.error.includes('Secret'), false);

  console.log('CONTACT_UNIT_TESTS_PASS (8/8 cases)');
} finally {
  globalThis.fetch = origFetch;
  process.env = origEnv;
}
