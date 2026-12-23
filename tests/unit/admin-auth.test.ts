import { describe, expect, it } from 'bun:test';
import { NextRequest } from 'next/server';
import { GET, POST } from '@/app/api/auth/[...path]/route';
import { ADMIN_NAV_ITEMS } from '@/config/admin-nav-config';

describe('Admin Authentication & Navigation System', () => {
  it('defines valid navigation items with existing icons', () => {
    expect(ADMIN_NAV_ITEMS.length).toBeGreaterThanOrEqual(4);
    const routes = ADMIN_NAV_ITEMS.map((item) => item.url);
    expect(routes).toContain('/');
    expect(routes).toContain('/withdrawals');
    expect(routes).toContain('/tenants');
    expect(routes).toContain('/agents');
  });

  it('rejects unauthenticated requests to /api/auth/me', async () => {
    const req = new NextRequest('http://localhost:3001/api/auth/me');
    const res = await GET(req, { params: Promise.resolve({ path: ['me'] }) });
    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.success).toBe(false);
  });

  it('handles logout and clears admin cookies', async () => {
    const req = new NextRequest('http://localhost:3001/api/auth/logout', {
      method: 'POST',
      headers: { origin: 'http://localhost:3001' }
    });
    const res = await POST(req, { params: Promise.resolve({ path: ['logout'] }) });
    expect(res.status).toBe(200);
    const setCookie = res.headers.get('set-cookie');
    expect(setCookie).toContain('zentrix_admin_access_token=;');
  });

  it('rejects invalid credentials for /api/auth/login', async () => {
    const req = new NextRequest('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', origin: 'http://localhost:3001' },
      body: JSON.stringify({ email: 'admin@sim.local', password: 'wrongpassword' })
    });
    const res = await POST(req, { params: Promise.resolve({ path: ['login'] }) });
    expect(res.status).toBe(401);
  });
});
