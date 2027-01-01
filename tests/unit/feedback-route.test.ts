import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/feedback/route';
import { MESSAGE_MAX } from '@/features/feedback/constants';
import { ADMIN_ACCESS_COOKIE } from '@/lib/auth/constants';

const ORIGIN = 'https://admin.example.com';
const ENV = {
  ADMIN_APP_ORIGIN: ORIGIN,
  GITHUB_FEEDBACK_TOKEN: 'test-token',
  GITHUB_FEEDBACK_REPO: 'acme/private-feedback',
  APP_COMMIT_SHA: 'a'.repeat(40)
};
const VALID = {
  kind: 'BUG',
  message: 'Nút duyệt không bấm được\nnhờ @octocat xem #12 <img src=x>',
  pagePath: '/withdrawals?status=PENDING',
  viewport: '390x844'
};
const ELEMENT = {
  type: 'BUTTON',
  selector: 'main:nth-of-type(1) > button:nth-of-type(2)',
  position: '10,-20 80x44'
};

const b64url = (v: unknown) => Buffer.from(JSON.stringify(v)).toString('base64url');
const jwt = (expOffset: number) =>
  `${b64url({ alg: 'RS256' })}.${b64url({
    admin_id: 'admin-7',
    token_type: 'admin_access',
    exp: Math.floor(Date.now() / 1000) + expOffset
  })}.sig`;

const submit = (
  body: unknown,
  { token = jwt(3600) as string | null, origin = ORIGIN, type = 'application/json' } = {}
) =>
  POST(
    new NextRequest(`${ORIGIN}/api/feedback`, {
      method: 'POST',
      headers: {
        origin,
        'content-type': type,
        ...(token && { cookie: `${ADMIN_ACCESS_COOKIE}=${token}` })
      },
      body: typeof body === 'string' ? body : JSON.stringify(body)
    })
  );

describe('POST /api/feedback', () => {
  const realFetch = globalThis.fetch;
  const realEnv = Object.fromEntries(Object.keys(ENV).map((key) => [key, process.env[key]]));
  let issues: { url: string; title: string; body: string; labels: string[] }[];

  function stubFetch({ role = 'SUPER_ADMIN', meStatus = 200, githubStatus = 201 } = {}) {
    globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
      if (String(url).startsWith('https://api.github.com/')) {
        issues.push({ url: String(url), ...JSON.parse(String(init?.body)) });
        return Response.json({ number: 42 }, { status: githubStatus });
      }
      return Response.json({ data: { role } }, { status: meStatus });
    }) as typeof fetch;
  }

  beforeEach(() => {
    issues = [];
    Object.assign(process.env, ENV);
    stubFetch();
  });

  afterEach(() => {
    globalThis.fetch = realFetch;
    for (const [key, value] of Object.entries(realEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  it('creates a labelled issue and neutralizes mentions, issue links and HTML', async () => {
    const res = await submit({ ...VALID, element: ELEMENT });
    expect(res.status).toBe(201);
    expect((await res.json()).data).toEqual({ issueNumber: 42 });

    const [issue] = issues;
    expect(issue.url).toBe('https://api.github.com/repos/acme/private-feedback/issues');
    expect(issue.title).toBe('[Bug] Nút duyệt không bấm được');
    expect(issue.labels).toEqual(['admin', 'bug']);
    for (const raw of ['@octocat', '#12', '<img']) expect(issue.body).not.toContain(raw);
    for (const row of [
      `- **Page:** \`${VALID.pagePath}\``,
      `- **Selector:** \`${ELEMENT.selector}\``,
      '- **Admin ID:** `admin-7`',
      '- **Role:** `SUPER_ADMIN`',
      `- **Commit:** \`${ENV.APP_COMMIT_SHA}\``
    ]) {
      expect(issue.body).toContain(row);
    }
  });

  it('drops fields the form never sends, such as the text of an element', async () => {
    await submit({ ...VALID, email: 'a@b.c', element: { ...ELEMENT, label: 'Nguyen Van A' } });
    expect(issues[0].body).not.toContain('Nguyen Van A');
    expect(issues[0].body).not.toContain('a@b.c');
  });

  it('accepts operators and refuses accounts of a broker', async () => {
    stubFetch({ role: 'OPERATOR' });
    expect((await submit(VALID)).status).toBe(201);
    stubFetch({ role: 'TENANT' });
    expect((await submit(VALID)).status).toBe(403);
    expect(issues).toHaveLength(1);
  });

  it('never reaches GitHub without a session the backend confirms', async () => {
    expect((await submit(VALID, { token: null })).status).toBe(401);
    expect((await submit(VALID, { token: jwt(-10) })).status).toBe(401);
    stubFetch({ meStatus: 401 });
    expect((await submit(VALID)).status).toBe(401);
    expect(issues).toHaveLength(0);
  });

  it('refuses other sites and bodies that are not JSON', async () => {
    expect((await submit(VALID, { origin: 'https://evil.example.com' })).status).toBe(403);
    expect((await submit(VALID, { type: 'text/plain' })).status).toBe(415);
    expect(issues).toHaveLength(0);
  });

  it('rejects malformed, blank and oversized feedback', async () => {
    for (const body of [
      'not json',
      { ...VALID, message: '  \n ' },
      { ...VALID, message: 'a'.repeat(MESSAGE_MAX + 1) },
      { ...VALID, kind: 'OTHER' },
      { ...VALID, pagePath: 'https://evil.example.com' },
      { ...VALID, element: { ...ELEMENT, position: 'here' } }
    ]) {
      expect((await submit(body)).status).toBe(400);
    }
    expect(issues).toHaveLength(0);
  });

  it('is off without a token and reports GitHub failures without leaking it', async () => {
    stubFetch({ githubStatus: 401 });
    const failed = await submit(VALID);
    expect(failed.status).toBe(502);
    expect(await failed.text()).not.toContain(ENV.GITHUB_FEEDBACK_TOKEN);

    delete process.env.GITHUB_FEEDBACK_TOKEN;
    expect((await submit(VALID)).status).toBe(404);
  });
});
