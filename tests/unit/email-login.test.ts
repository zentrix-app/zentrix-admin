import { afterEach, describe, expect, it } from 'bun:test';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/auth/[...path]/route';
import { POST as ADMIN_PROXY } from '@/app/api/auth/admin/[...path]/route';
import { mapCurrentAdmin } from '@/features/team/utils/access';
import { fetchLoginMethod } from '@/lib/auth/login-method';
import { clientHeaders } from '@/lib/gateway/client-headers';
import { LoginMethod } from '@/lib/services/team.types';

const APP = 'http://localhost:3001';
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

function backend(status: number, body: unknown) {
  const calls: { url: string; body: unknown }[] = [];
  globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
    calls.push({ url: String(url), body: init?.body && JSON.parse(String(init.body)) });
    return Response.json(body, { status });
  }) as typeof fetch;
  return calls;
}

const call = (action: string, body: unknown, origin = APP) =>
  POST(
    new NextRequest(`${APP}/api/auth/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', origin },
      body: JSON.stringify(body)
    }),
    { params: Promise.resolve({ path: [action] }) }
  );

describe('Admin sign-in by emailed code', () => {
  it('asks the backend for a code and returns only the request id', async () => {
    const calls = backend(200, { data: { request_id: 'r1', expires_in: 600 } });
    const res = await call('login-code', { email: ' Boss@Example.com ' });
    expect(calls[0].url).toEndWith('/auth/admin/login/code');
    expect(calls[0].body).toEqual({ email: 'boss@example.com' });
    expect((await res.json()).data).toEqual({ request_id: 'r1' });
  });

  it('keeps the tokens in httpOnly cookies and out of the answer', async () => {
    const calls = backend(200, {
      data: { admin_id: 'a1', role: 'SUPER_ADMIN', access_token: 'acc', refresh_token: 'ref' }
    });
    const res = await call('login-verify', { email: 'b@x.co', request_id: 'r1', code: '12345678' });
    expect(calls[0].url).toEndWith('/auth/admin/login/verify');
    expect(calls[0].body).toEqual({ request_id: 'r1', code: '12345678' });
    const text = await res.text();
    expect(text).toContain('b@x.co');
    expect(text).not.toContain('"acc"');
    const cookies = res.headers.getSetCookie();
    const access = cookies.find((c) => c.startsWith('zentrix_admin_access_token=acc'));
    expect(access?.toLowerCase()).toContain('httponly');
  });

  it.each([
    [401, 'Mã không đúng'],
    [410, 'gửi lại mã mới'],
    [500, 'hãy thử lại']
  ])('explains a %i and sets no session', async (status, message) => {
    backend(status, { success: false });
    const res = await call('login-verify', { request_id: 'r', code: '1' });
    expect(res.status).toBe(status);
    expect((await res.json()).error.message).toContain(message);
    expect(res.headers.getSetCookie()).toEqual([]);
  });

  it('gives the backend gateway the real client address for its rate limits', () => {
    process.env.TRUSTED_CLIENT_IP_HEADER = 'cf-connecting-ip';
    const sent = clientHeaders(new Headers({ 'cf-connecting-ip': '203.0.113.7' }));
    delete process.env.TRUSTED_CLIENT_IP_HEADER;
    expect(sent).toEqual({ 'X-Forwarded-For': '203.0.113.7', 'CF-Connecting-IP': '203.0.113.7' });
  });

  it('refuses another site', async () => {
    const calls = backend(200, {});
    expect((await call('login-code', { email: 'a@b.co' }, 'https://evil.example')).status).toBe(
      403
    );
    expect(calls).toEqual([]);
  });

  it('does not expose the token answer through the generic proxy', async () => {
    const calls = backend(200, { data: { access_token: 'acc' } });
    const path = ['login', 'verify'];
    const req = new NextRequest(`${APP}/api/auth/admin/login/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', origin: APP },
      body: '{}'
    });
    expect((await ADMIN_PROXY(req, { params: Promise.resolve({ path }) })).status).toBe(404);
    expect(calls).toEqual([]);
  });

  it('reads how the backend signs admins in', async () => {
    backend(200, { data: { method: 'EMAIL_CODE' } });
    expect(await fetchLoginMethod()).toBe(LoginMethod.EMAIL_CODE);
    backend(404, {});
    expect(await fetchLoginMethod()).toBe(LoginMethod.PASSWORD);
    backend(401, { message: 'Authorization header required' });
    expect(await fetchLoginMethod()).toBe(LoginMethod.PASSWORD);
    backend(502, {});
    expect(await fetchLoginMethod()).toBeUndefined();
  });

  it('marks accounts of an email sign-in server', () => {
    const raw = {
      id: 'a',
      email: 'a@b.co',
      name: 'A',
      role: 'OPERATOR',
      all_tenants: true,
      tenant_ids: []
    };
    expect(mapCurrentAdmin({ ...raw, login_method: 'EMAIL_CODE' }).emailLogin).toBe(true);
    expect(mapCurrentAdmin(raw).emailLogin).toBe(false);
  });
});
