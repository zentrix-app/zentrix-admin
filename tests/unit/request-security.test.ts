import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test';
import { NextRequest } from 'next/server';
import * as authAdmin from '@/app/api/auth/admin/[...path]/route';
import { POST as authPost } from '@/app/api/auth/[...path]/route';
import * as broker from '@/app/api/broker/[...path]/route';
import * as wallet from '@/app/api/wallet/[...path]/route';
import { register } from '@/instrumentation';
import { trustedOrigins } from '@/lib/gateway/request-guard';

const APP = 'https://admin.example.com';
// A new session per call, because a logout ends its tokens for the whole process
let sessions = 0;
const session = () => {
  sessions += 1;
  return `zentrix_admin_access_token=tok${sessions}; zentrix_admin_refresh_token=ref${sessions}`;
};
const FORM = 'application/x-www-form-urlencoded';
const JSON_TYPE = 'application/json';
const realFetch = globalThis.fetch;
const env = process.env as Record<string, string | undefined>;
const saved = { ...env };

let calls: { url: string; headers: Headers }[];

beforeEach(() => {
  calls = [];
  env.ADMIN_APP_ORIGIN = APP;
  delete env.TRUSTED_CLIENT_IP_HEADER;
  globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
    calls.push({ url: String(url), headers: new Headers(init?.headers) });
    return Response.json({ success: true, data: {} });
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = realFetch;
  for (const key of ['ADMIN_APP_ORIGIN', 'TRUSTED_CLIENT_IP_HEADER', 'NODE_ENV', 'PORT']) {
    if (saved[key] === undefined) delete env[key];
    else env[key] = saved[key];
  }
});

type Handler = (
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) => Promise<Response>;

const send = (
  handler: Handler,
  path: string[],
  headers: Record<string, string>,
  init: { method?: string; body?: BodyInit } = {}
) =>
  handler(
    new NextRequest(`${APP}/api/x`, {
      method: 'POST',
      ...init,
      headers: { cookie: session(), ...headers }
    }),
    { params: Promise.resolve({ path }) }
  );

const APPROVE = ['withdrawals', 'w1', 'approve'];

describe('cross-site request forgery', () => {
  it('refuses the empty form auto-submitted from a sibling subdomain', async () => {
    const attack = {
      origin: 'https://blog.example.com',
      'sec-fetch-site': 'same-site',
      'content-type': FORM
    };
    expect((await send(wallet.POST, APPROVE, attack)).status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  it('refuses every write method without proof of origin', async () => {
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE'] as const) {
      for (const headers of [
        {},
        { origin: 'null' },
        { origin: `${APP}.evil.com` },
        { origin: 'http://admin.example.com' },
        { 'sec-fetch-site': 'same-site' },
        { 'sec-fetch-site': 'none' },
        // A Host header never makes its own origin trusted
        { host: 'evil.com', origin: 'https://evil.com' }
      ]) {
        const res = await send(wallet[method], APPROVE, headers as Record<string, string>, {
          method
        });
        expect(res.status).toBe(403);
      }
    }
    expect(calls).toHaveLength(0);
  });

  it('protects login, logout and refresh too', async () => {
    for (const action of ['login', 'logout', 'refresh']) {
      const res = await send(authPost, [action], { origin: 'https://blog.example.com' });
      expect(res.status).toBe(403);
      expect(res.headers.get('set-cookie')).toBeNull();
    }
    expect(calls).toHaveLength(0);
  });

  it('accepts the app itself, with Origin or with same-origin fetch metadata', async () => {
    expect((await send(wallet.POST, APPROVE, { origin: APP })).status).toBe(200);
    expect((await send(wallet.POST, APPROVE, { 'sec-fetch-site': 'same-origin' })).status).toBe(
      200
    );
    expect((await send(authPost, ['logout'], { origin: APP })).status).toBe(200);
  });

  it('refuses form and text bodies even from the app origin', async () => {
    for (const type of [FORM, 'text/plain', 'multipart/form-data; boundary=x']) {
      const headers = { origin: APP, 'content-type': type };
      expect((await send(wallet.POST, APPROVE, headers)).status).toBe(415);
      expect((await send(authPost, ['login'], headers, { body: 'a=b' })).status).toBe(415);
    }
    expect(calls).toHaveLength(0);
    const ok = { origin: APP, 'content-type': `${JSON_TYPE}; charset=utf-8` };
    expect((await send(wallet.POST, APPROVE, ok, { body: '{}' })).status).toBe(200);
  });

  it('takes a multipart body only on the CSV upload route', async () => {
    const body = () => {
      const form = new FormData();
      form.append('file', new File(['a'], 'a.csv'));
      return form;
    };
    const headers = { origin: APP };
    expect((await send(broker.POST, ['reports', 'csv'], headers, { body: body() })).status).toBe(
      200
    );
    expect((await send(broker.POST, ['x', 'statements'], headers, { body: body() })).status).toBe(
      415
    );
  });

  it('fails closed in production when the origin is missing or malformed', async () => {
    const quiet = spyOn(console, 'error').mockImplementation(() => {});
    env.NODE_ENV = 'production';
    for (const value of [undefined, '', 'admin.example.com', `${APP}/path`, 'null', '*']) {
      if (value === undefined) delete env.ADMIN_APP_ORIGIN;
      else env.ADMIN_APP_ORIGIN = value;
      expect(trustedOrigins()).toEqual([]);
      const headers = { origin: APP, 'sec-fetch-site': 'same-origin' };
      expect((await send(wallet.POST, APPROVE, headers)).status).toBe(403);
    }
    quiet.mockRestore();
  });

  it('names every invalid origin at startup and accepts a written default port', async () => {
    const errors = spyOn(console, 'error').mockImplementation(() => {});
    const bad = ['admin.example.com', `${APP}/path`, 'https://*.example.com', 'ftp://a.test'];
    env.ADMIN_APP_ORIGIN = [
      `${APP}:443`,
      'http://lan.test:80/',
      ...bad,
      'https://u:pw@b.test'
    ].join();
    expect(trustedOrigins()).toEqual([APP, 'http://lan.test']);
    await register();
    const lines = errors.mock.calls.map(([line]) => String(line));
    expect(lines).toHaveLength(bad.length + 1);
    bad.forEach((entry, i) => expect(lines[i]).toContain(JSON.stringify(entry)));
    expect(lines.join()).not.toContain('pw');
    errors.mockClear();
    env.ADMIN_APP_ORIGIN = `${APP}:443,`;
    await register();
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it('reads several origins and defaults to localhost only in development', () => {
    env.ADMIN_APP_ORIGIN = `${APP}/, http://10.0.0.5:3001`;
    expect(trustedOrigins()).toEqual([APP, 'http://10.0.0.5:3001']);
    delete env.ADMIN_APP_ORIGIN;
    env.PORT = '3005';
    expect(trustedOrigins()).toEqual(['http://localhost:3005', 'http://127.0.0.1:3005']);
  });
});

describe('proxy path', () => {
  const read = (handler: Handler, path: string[]) => send(handler, path, {}, { method: 'GET' });

  it('refuses the path tricks that reached /metrics', async () => {
    for (const path of [
      ['.\t.', '.\t.', '.\t.', 'metrics'],
      ['.%09.', '.%09.', 'metrics'],
      ['.\n.', 'metrics'],
      ['..', 'metrics'],
      ['.', 'metrics'],
      ['.. ', 'metrics'],
      ['%2e%2e', 'metrics'],
      ['a/b'],
      ['a\\b'],
      ['a;b'],
      ['a@b'],
      ['']
    ]) {
      expect((await read(broker.GET, path)).status).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });

  it('never returns login tokens to scripts', async () => {
    for (const segment of ['login?x=1', 'login%3Fx=1', 'login#', 'login ', 'login\n', 'lo%67in']) {
      expect((await send(authAdmin.POST, [segment], { origin: APP })).status).toBe(400);
    }
    expect((await send(authAdmin.POST, ['login'], { origin: APP })).status).toBe(404);
    expect(calls).toHaveLength(0);
  });

  it('still forwards every kind of id the routes use, and the query', async () => {
    const id = '11111111-1111-1111-1111-111111111111';
    for (const segment of [id, 'vantage-vn', 'auto_withdraw', '50012345', 'v1.2']) {
      expect((await read(broker.GET, [segment, 'partners'])).status).toBe(200);
      expect(calls.at(-1)?.url).toEndWith(`/api/v1/brokers/${segment}/partners`);
    }
    await wallet.GET(
      new NextRequest(`${APP}/api/x?q=a%20b%26c`, { headers: { cookie: session() } }),
      {
        params: Promise.resolve({ path: ['x'] })
      }
    );
    expect(new URL(calls.at(-1)?.url ?? '').searchParams.get('q')).toBe('a b&c');
  });
});

describe('client address and browser in the audit log', () => {
  it('ignores a setting that is not a header name and says so at startup', async () => {
    const errors = spyOn(console, 'error').mockImplementation(() => {});
    for (const name of ['x real ip', 'x-real-ip, x-forwarded-for', 'X-Real-IP:', 'địa-chỉ']) {
      env.TRUSTED_CLIENT_IP_HEADER = name;
      const headers = { origin: APP, 'x-real-ip': '203.0.113.9' };
      expect((await send(wallet.POST, APPROVE, headers)).status).toBe(200);
      expect(calls.at(-1)?.headers.get('x-forwarded-for')).toBeNull();
      errors.mockClear();
      await register();
      expect(errors.mock.calls.map(String).join()).toContain(JSON.stringify(name));
    }
    errors.mockRestore();
  });

  const forged = {
    origin: APP,
    'user-agent': 'Firefox/1',
    'x-forwarded-for': '6.6.6.6',
    'x-real-ip': '10.1.2.3'
  };

  it('forwards the browser but never an address the client sent', async () => {
    await send(wallet.POST, APPROVE, forged);
    await send(authPost, ['logout'], forged);
    expect(calls).toHaveLength(2);
    for (const { headers } of calls) {
      expect(headers.get('user-agent')).toBe('Firefox/1');
      expect(headers.get('x-forwarded-for')).toBeNull();
      expect(headers.get('x-real-ip')).toBeNull();
    }
  });

  it('uses only the header the ingress owns, and only a single valid address', async () => {
    env.TRUSTED_CLIENT_IP_HEADER = 'x-real-ip';
    await send(wallet.POST, APPROVE, forged);
    expect(calls[0].headers.get('x-forwarded-for')).toBe('10.1.2.3');
    for (const value of ['6.6.6.6, 10.1.2.3', 'abc', '']) {
      await send(wallet.POST, APPROVE, { ...forged, 'x-real-ip': value });
      expect(calls.at(-1)?.headers.get('x-forwarded-for')).toBeNull();
    }
  });
});
