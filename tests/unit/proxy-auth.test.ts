import { describe, expect, it } from 'bun:test';
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';

function jwt(exp: number): string {
  const enc = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
  return `${enc({ alg: 'none' })}.${enc({ exp, token_type: 'admin' })}.sig`;
}

function page(cookie?: string) {
  return proxy(
    new NextRequest('http://localhost:3001/payouts', cookie ? { headers: { cookie } } : undefined)
  );
}

const nowSec = () => Math.floor(Date.now() / 1000);

describe('proxy route protection', () => {
  it('redirects when there is no token', async () => {
    const res = await page();
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toContain('/login');
  });

  it('redirects on a non-JWT access cookie', async () => {
    const res = await page('zentrix_admin_access_token=garbage');
    expect(res.headers.get('location')).toContain('/login');
  });

  it('redirects on an expired access token without a refresh token', async () => {
    const res = await page(`zentrix_admin_access_token=${jwt(nowSec() - 60)}`);
    expect(res.headers.get('location')).toContain('/login');
  });

  it('lets a valid, unexpired token through', async () => {
    const res = await page(`zentrix_admin_access_token=${jwt(nowSec() + 600)}`);
    expect(res.headers.get('location')).toBeNull();
  });
});
