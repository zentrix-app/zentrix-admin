import { afterEach, describe, expect, it } from 'bun:test';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/auth/[...path]/route';
import { proxy } from '@/proxy';

const APP = 'http://localhost:3001';
const ACCESS = 'zentrix_admin_access_token';
const REFRESH = 'zentrix_admin_refresh_token';
const realFetch = globalThis.fetch;

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
const jwt = (offset: number, id = 'x') =>
  `${encode({ alg: 'none' })}.${encode({ exp: Math.floor(Date.now() / 1000) + offset, id })}.sig`;

afterEach(() => {
  globalThis.fetch = realFetch;
});

// Backend whose refresh tokens work exactly once, like auth-svc without a grace period
function backend(options: { refresh?: string[]; live?: string[]; down?: boolean }) {
  const usable = new Set(options.refresh ?? []);
  const live = new Set(options.live ?? []);
  const seen = { refresh: 0, me: 0 };
  globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
    if (options.down) throw new Error('offline');
    // Lets parallel requests overlap
    await Bun.sleep(5);
    if (String(url).endsWith('/token/refresh')) {
      seen.refresh += 1;
      const token = JSON.parse(String(init?.body)).refresh_token;
      if (!usable.delete(token)) return Response.json({ success: false }, { status: 401 });
      const access = jwt(600, `new-${token}`);
      live.add(access);
      usable.add(`${token}+`);
      return Response.json({ data: { access_token: access, refresh_token: `${token}+` } });
    }
    if (String(url).endsWith('/logout')) return Response.json({ success: true });
    seen.me += 1;
    const token = new Headers(init?.headers).get('authorization')?.replace('Bearer ', '') ?? '';
    return Response.json({}, { status: live.has(token) ? 200 : 401 });
  }) as typeof fetch;
  return seen;
}

const open = (path: string, access?: string, refresh?: string) => {
  const cookie = [access && `${ACCESS}=${access}`, refresh && `${REFRESH}=${refresh}`]
    .filter(Boolean)
    .join('; ');
  return proxy(new NextRequest(`${APP}${path}`, { headers: { cookie } }));
};

const post = (action: string, refresh: string) =>
  POST(
    new NextRequest(`${APP}/api/auth/${action}`, {
      method: 'POST',
      headers: { origin: APP, cookie: `${REFRESH}=${refresh}` }
    }),
    { params: Promise.resolve({ path: [action] }) }
  );

describe('parallel requests after the access token expired', () => {
  it('renews once and lets every page through with the same tokens', async () => {
    const seen = backend({ refresh: ['par'] });
    const pages = ['/', '/withdrawals', '/billing', '/team', '/audit'];
    const [api, ...results] = await Promise.all([
      post('refresh', 'par'),
      ...pages.map((path) => open(path, jwt(-60), 'par'))
    ]);
    expect(seen.refresh).toBe(1);
    expect(api.status).toBe(200);
    for (const res of results) {
      expect(res.headers.get('location')).toBeNull();
      expect(res.cookies.get(REFRESH)?.value).toBe('par+');
    }
    // A straggler that still carries the old token
    expect((await open('/usage', undefined, 'par')).cookies.get(REFRESH)?.value).toBe('par+');
    expect(seen.refresh).toBe(1);
  });

  it('keeps the cookies when the renewal is refused or the backend is down', async () => {
    for (const down of [false, true]) {
      backend({ down });
      const res = await open('/withdrawals', jwt(-60), `lost-${down}`);
      expect(res.headers.get('location')).toBe(`${APP}/login`);
      expect(res.headers.get('set-cookie')).toBeNull();
    }
  });

  it('does not hand out the tokens of a session that was logged out', async () => {
    backend({ refresh: ['bye'] });
    await open('/', undefined, 'bye');
    await post('logout', 'bye+');
    const late = await open('/', undefined, 'bye');
    expect(late.headers.get('location')).toBe(`${APP}/login`);
    expect(late.headers.get('set-cookie')).toBeNull();
  });
});

describe('login page', () => {
  it('renders for a revoked session with an unexpired token and clears the cookies', async () => {
    backend({});
    const res = await open('/login', jwt(600), 'revoked');
    expect(res.headers.get('location')).toBeNull();
    expect(res.cookies.get(ACCESS)?.value).toBe('');
    expect(res.cookies.get(REFRESH)?.value).toBe('');
  });

  it('sends a live session to the app', async () => {
    const token = jwt(600, 'live');
    const seen = backend({ live: [token] });
    const res = await open('/login', token, 'unused');
    expect(res.headers.get('location')).toBe(`${APP}/`);
    expect(seen.refresh).toBe(0);
  });

  it('renews an expired but valid session before leaving', async () => {
    backend({ refresh: ['old'] });
    const res = await open('/login', jwt(-60), 'old');
    expect(res.headers.get('location')).toBe(`${APP}/`);
    expect(res.cookies.get(REFRESH)?.value).toBe('old+');
  });

  it('renders and keeps the cookies when the backend is down', async () => {
    backend({ down: true });
    const res = await open('/login', jwt(600), 'maybe');
    expect(res.headers.get('location')).toBeNull();
    expect(res.headers.get('set-cookie')).toBeNull();
  });
});
