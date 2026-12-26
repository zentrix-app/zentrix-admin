import { afterEach, describe, expect, it, spyOn } from 'bun:test';
import { NextRequest } from 'next/server';
import { GET, POST } from '@/app/api/auth/[...path]/route';
import * as wallet from '@/app/api/wallet/[...path]/route';
import { proxy } from '@/proxy';

const APP = 'http://localhost:3001';
const ACCESS = 'zentrix_admin_access_token';
const REFRESH = 'zentrix_admin_refresh_token';
const realFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = realFetch;
});

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
const jwt = (id: string) =>
  `${encode({ alg: 'none' })}.${encode({ exp: Math.floor(Date.now() / 1000) + 600, id })}.sig`;

// Tokens rotate as a -> a+; a renewal of a held token waits until it is released
function backend(held: string[] = []) {
  const gates = new Map(held.map((token) => [token, Promise.withResolvers<void>()]));
  const seen = { renewed: [] as string[], revoked: [] as string[], other: 0 };
  globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
    const path = String(url);
    if (path.endsWith('/token/refresh')) {
      const token = JSON.parse(String(init?.body)).refresh_token as string;
      seen.renewed.push(token);
      await gates.get(token)?.promise;
      const data = { access_token: jwt(`${token}+`), refresh_token: `${token}+` };
      return Response.json({ data });
    }
    if (path.endsWith('/logout')) {
      seen.revoked.push(JSON.parse(String(init?.body)).refresh_token);
      return Response.json({ success: true });
    }
    seen.other += 1;
    return Response.json({ success: true, data: {} });
  }) as typeof fetch;
  return { seen, release: (token: string) => gates.get(token)?.resolve() };
}

const request = (path: string, refresh?: string, access?: string, method = 'GET') => {
  const cookie = [access && `${ACCESS}=${access}`, refresh && `${REFRESH}=${refresh}`]
    .filter(Boolean)
    .join('; ');
  return new NextRequest(`${APP}${path}`, { method, headers: { origin: APP, cookie } });
};
const page = (refresh?: string, access?: string, path = '/') =>
  proxy(request(path, refresh, access));
const auth = (action: string, refresh: string, access?: string) =>
  POST(request(`/api/auth/${action}`, refresh, access, 'POST'), {
    params: Promise.resolve({ path: [action] })
  });

describe('logout while the session is being renewed', () => {
  it('waits for the renewal, revokes its tokens and lets no response set them', async () => {
    const { seen, release } = backend(['race']);
    const renewals = [page('race'), page('race', undefined, '/login'), auth('refresh', 'race')];
    await Bun.sleep(5);
    const logout = auth('logout', 'race');
    await Bun.sleep(5);
    expect(seen.revoked).toEqual([]);
    release('race');
    const done = await logout;
    expect(done.cookies.get(REFRESH)?.value).toBe('');
    expect(seen.revoked.toSorted()).toEqual(['race', 'race+']);
    for (const res of await Promise.all(renewals)) {
      expect(res.cookies.get(REFRESH)?.value ?? '').toBe('');
      expect(res.cookies.get(ACCESS)?.value ?? '').toBe('');
    }
    expect(seen.renewed).toEqual(['race']);
  });

  it('answers in time when the renewal hangs, and still revokes the late tokens', async () => {
    const { seen, release } = backend(['hang']);
    const late = page('hang');
    const start = performance.now();
    await auth('logout', 'hang');
    expect(performance.now() - start).toBeLessThan(3_000);
    expect(seen.revoked).toEqual(['hang']);
    release('hang');
    const res = await late;
    expect(res.headers.get('set-cookie')).toBeNull();
    expect(seen.revoked).toEqual(['hang', 'hang+']);
  });

  it('refuses cookies from a renewal response that arrives after the logout', async () => {
    const { seen } = backend();
    // Answered before the logout, but the browser stores it afterwards
    const access = (await page('sent')).cookies.get(ACCESS)?.value;
    await auth('logout', 'sent');
    expect(seen.revoked.toSorted()).toEqual(['sent', 'sent+']);
    expect((await page('sent+', access)).headers.get('location')).toBe(`${APP}/login`);
    const params = (path: string[]) => ({ params: Promise.resolve({ path }) });
    const api = await wallet.GET(request('/api/wallet/x', 'sent+', access), params(['x']));
    expect(api.status).toBe(401);
    const me = await GET(request('/api/auth/me', 'sent+', access), params(['me']));
    expect(me.status).toBe(401);
    expect(seen.other).toBe(0);
    expect(seen.renewed).toEqual(['sent']);
  });

  it('finds the older renewal from the new token', async () => {
    backend();
    const access = (await page('back')).cookies.get(ACCESS)?.value;
    await auth('logout', 'back+');
    expect((await page(undefined, access)).headers.get('location')).toBe(`${APP}/login`);
    expect((await page('back')).headers.get('set-cookie')).toBeNull();
  });
});

describe('a stalled renewal', () => {
  it("does not delay another admin's logout", async () => {
    const { release } = backend(['stalled']);
    const stalled = page('stalled');
    const start = performance.now();
    await auth('logout', 'someone-else');
    expect(performance.now() - start).toBeLessThan(200);
    release('stalled');
    // The other admin's session is untouched
    expect((await stalled).cookies.get(REFRESH)?.value).toBe('stalled+');
  });

  it('is given up after the time limit, and can be tried again', async () => {
    const limit = spyOn(AbortSignal, 'timeout').mockImplementation(() => {
      const abort = new AbortController();
      setTimeout(() => abort.abort(), 20);
      return abort.signal;
    });
    let calls = 0;
    globalThis.fetch = ((_url: string, init?: RequestInit) => {
      calls += 1;
      return new Promise((_, reject) =>
        init?.signal?.addEventListener('abort', () => reject(new Error('timeout')))
      );
    }) as unknown as typeof fetch;
    const res = await page('never');
    expect(res.headers.get('location')).toBe(`${APP}/login`);
    expect(res.headers.get('set-cookie')).toBeNull();
    expect(limit).toHaveBeenCalledWith(10_000);
    await page('never');
    expect(calls).toBe(2);
    limit.mockRestore();
  });
});
