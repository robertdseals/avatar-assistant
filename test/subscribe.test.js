const { describe, test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/subscribe');

const TOKEN = 'subscribe-token-do-not-leak';
const URL = 'https://example-redis.test';

function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = String(value);
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    end() {
      this.ended = true;
      return this;
    },
  };
}

async function call(body, headers = {}) {
  const res = mockRes();
  await handler({
    method: 'POST',
    headers: { origin: 'https://shaleygardens.com', 'x-real-ip': '203.0.113.40', ...headers },
    body,
  }, res);
  return res;
}

function redisFetch(onWrite) {
  return async (url, options) => {
    const command = JSON.parse(options.body);
    if (command[0] === 'EVAL') {
      return { ok: true, text: async () => JSON.stringify({ result: [1, 0] }) };
    }
    return onWrite(url, command);
  };
}

describe('newsletter signup', { concurrency: 1 }, () => {
  let originalFetch;

  beforeEach(() => {
    handler._resetForTests();
    process.env.KV_REST_API_URL = URL;
    process.env.KV_REST_API_TOKEN = TOKEN;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.RESEND_API_KEY;
    delete process.env.NEWSLETTER_FROM;
    delete process.env.ADMIN_SEND_TOKEN;
    delete process.env.VERCEL_URL;
    originalFetch = global.fetch;
    global.fetch = async () => {
      throw new Error('fetch should not have been called');
    };
  });

  afterEach(() => {
    global.fetch = originalFetch;
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
  });

  test('saves a new email in the shared set and does not send mail', async () => {
    const writes = [];
    global.fetch = redisFetch(async (url, command) => {
      writes.push({ url, command });
      return { ok: true, text: async () => JSON.stringify({ result: 1 }) };
    });

    const res = await call({ email: '  Gardener@Example.com ' });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.status, 'ok');
    assert.match(res.body.message, /signed up/i);
    assert.match(res.body.message, /junk or spam folder/);
    assert.ok(res.body.message.length < 240);
    assert.equal(writes.length, 2);
    assert.deepEqual(writes[0], {
      url: URL,
      command: ['SADD', 'shaley:newsletter:emails', 'gardener@example.com'],
    });
    assert.equal(writes[1].url, URL);
    assert.deepEqual(writes[1].command.slice(0, 3), ['HSETNX', 'shaley:newsletter:meta', 'gardener@example.com']);
    const meta = JSON.parse(writes[1].command[3]);
    assert.equal(meta.page, '');
    assert.equal(meta.utm_source, '');
    assert.equal(meta.utm_medium, '');
    assert.equal(meta.utm_campaign, '');
    assert.match(meta.subscribedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    assert.equal(JSON.stringify(res.body).includes(TOKEN), false);
  });

  test('treats an address already in the set as a friendly success', async () => {
    global.fetch = redisFetch(async () => ({ ok: true, text: async () => JSON.stringify({ result: 0 }) }));
    const res = await call({ email: 'gardener@example.com' });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.status, 'ok');
  });

  test('rejects a bad email before touching the store', async () => {
    let wrote = false;
    global.fetch = redisFetch(async () => {
      wrote = true;
      return { ok: true, text: async () => JSON.stringify({ result: 1 }) };
    });
    const res = await call({ email: 'not-an-email' });
    assert.equal(res.statusCode, 400);
    assert.match(res.body.error, /valid email/i);
    assert.equal(wrote, false);
  });

  test('a filled honeypot looks successful and is not stored', async () => {
    let wrote = false;
    global.fetch = redisFetch(async () => {
      wrote = true;
      return { ok: true, text: async () => JSON.stringify({ result: 1 }) };
    });
    const res = await call({ email: 'gardener@example.com', website: 'https://spam.test' });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(wrote, false);
  });

  test('says the newsletter is coming soon when Redis is not configured', async () => {
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    let called = false;
    global.fetch = async () => {
      called = true;
      return { ok: true, text: async () => '{}' };
    };
    const res = await call({ email: 'gardener@example.com' });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.status, 'soon');
    assert.match(res.body.message, /coming soon/i);
    assert.equal(called, false);
  });

  test('hides a store failure and never returns the token', async () => {
    global.fetch = redisFetch(async () => ({
      ok: false,
      status: 401,
      text: async () => `denied ${TOKEN}`,
    }));
    const res = await call({ email: 'gardener@example.com' });
    assert.equal(res.statusCode, 503);
    assert.equal(JSON.stringify(res.body).includes(TOKEN), false);
    assert.match(res.body.error, /try again/i);
  });

  test('answers a Spanish signup in Spanish', async () => {
    global.fetch = redisFetch(async () => ({ ok: true, text: async () => JSON.stringify({ result: 1 }) }));
    const res = await call({ email: 'jardin@example.com', lang: 'es' });
    assert.equal(res.statusCode, 200);
    assert.match(res.body.message, /suscrito/i);
    assert.ok(res.body.message.length < 240);
    const bad = await call({ email: 'no-es-correo', lang: 'es' }, { 'x-real-ip': '203.0.113.41' });
    assert.equal(bad.statusCode, 400);
    assert.match(bad.body.error, /correo válida/);
  });

  test('uses the same origin rule as the chat', async () => {
    const res = await call({ email: 'gardener@example.com' }, { origin: 'https://evil.example' });
    assert.equal(res.statusCode, 403);
  });

  test('stores the signup page and campaign labels without blocking the list', async () => {
    const writes = [];
    global.fetch = redisFetch(async (url, command) => {
      writes.push(command);
      return { ok: true, text: async () => JSON.stringify({ result: 1 }) };
    });
    const ok = await call({
      email: 'gardener@example.com',
      page: '/es/ocala-january-planting-guide.html',
      utm_source: 'newsletter',
      utm_medium: 'email',
      utm_campaign: 'week-1',
    }, { 'x-real-ip': '203.0.113.42' });
    assert.equal(ok.statusCode, 200);
    assert.equal(ok.body.status, 'ok');
    const metaWrite = writes.find((command) => command[0] === 'HSETNX');
    const meta = JSON.parse(metaWrite[3]);
    assert.equal(metaWrite[1], 'shaley:newsletter:meta');
    assert.equal(metaWrite[2], 'gardener@example.com');
    assert.equal(meta.page, '/es/ocala-january-planting-guide.html');
    assert.equal(meta.utm_source, 'newsletter');
    assert.equal(meta.utm_medium, 'email');
    assert.equal(meta.utm_campaign, 'week-1');
    assert.equal(JSON.stringify(ok.body).includes('gardener@example.com'), false);
  });

  test('drops a page or campaign label that is not a safe token', async () => {
    const { signupMeta } = require('../lib/newsletter');
    const meta = signupMeta({
      page: 'https://evil.example/phish',
      utm_source: 'bad label',
      utm_medium: 'social',
      utm_campaign: '../x',
    }, new Date('2026-12-18T15:00:00.000Z'));
    assert.deepEqual(meta, {
      subscribedAt: '2026-12-18T15:00:00.000Z',
      page: '',
      utm_source: '',
      utm_medium: 'social',
      utm_campaign: '',
    });
    const kept = signupMeta({
      page: '/freeze.html',
      utm_source: 'ocala-guide',
      utm_medium: 'site',
      utm_campaign: 'zone-9a',
    }, new Date('2026-12-18T15:00:00.000Z'));
    assert.equal(kept.page, '/freeze.html');
    assert.equal(kept.utm_source, 'ocala-guide');
    assert.equal(kept.utm_campaign, 'zone-9a');
  });

  test('a metadata failure still saves the address', async () => {
    const writes = [];
    global.fetch = redisFetch(async (url, command) => {
      writes.push(command[0]);
      if (command[0] === 'HSETNX') {
        return { ok: false, status: 500, text: async () => 'meta down' };
      }
      return { ok: true, text: async () => JSON.stringify({ result: 1 }) };
    });
    const res = await call({
      email: 'gardener@example.com',
      page: '/freeze.html',
      utm_source: 'home',
    }, { 'x-real-ip': '203.0.113.43' });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.status, 'ok');
    assert.deepEqual(writes, ['SADD', 'HSETNX']);
  });

  test('slows repeated signups from one address', async () => {
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    const headers = { 'x-real-ip': '203.0.113.77' };
    assert.equal((await call({ email: 'a@example.com' }, headers)).statusCode, 200);
    assert.equal((await call({ email: 'b@example.com' }, headers)).statusCode, 200);
    assert.equal((await call({ email: 'c@example.com' }, headers)).statusCode, 200);
    const blocked = await call({ email: 'd@example.com' }, headers);
    assert.equal(blocked.statusCode, 429);
    assert.equal(JSON.stringify(blocked.body).includes(TOKEN), false);
  });
});
