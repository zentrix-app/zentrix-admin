import { describe, expect, it } from 'bun:test';
import { NextRequest } from 'next/server';
import { createProxyHandler } from '@/lib/gateway/generic-proxy';
import { POST as authPost } from '@/app/api/auth/[...path]/route';

const handler = createProxyHandler({
  name: 'test',
  baseUrl: 'http://127.0.0.1:1',
  prefix: '/api/v1/test'
});

function call(path: string[], init?: ConstructorParameters<typeof NextRequest>[1]) {
  const req = new NextRequest('http://localhost:3001/api/test/x', init);
  return handler(req, { params: Promise.resolve({ path }) });
}

describe('generic proxy', () => {
  it('rejects path traversal segments', async () => {
    for (const seg of ['..', '%2e%2e', 'a%2fb', 'a\\b']) {
      const res = await call([seg], { headers: { cookie: 'zentrix_admin_access_token=t' } });
      expect(res.status).toBe(400);
    }
  });

  it('returns 401 without the admin access cookie', async () => {
    const res = await call(['withdrawals']);
    expect(res.status).toBe(401);
  });

  it('ignores a client-supplied Authorization header', async () => {
    const res = await call(['withdrawals'], { headers: { authorization: 'Bearer forged' } });
    expect(res.status).toBe(401);
  });
});

describe('admin login simulation', () => {
  it('does not accept hardcoded credentials when the backend is offline', async () => {
    const req = new NextRequest('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'http://localhost:3001' },
      body: JSON.stringify({ email: 'admin@sim.local', password: 'anything' })
    });
    const res = await authPost(req, { params: Promise.resolve({ path: ['login'] }) });
    expect(res.status).toBe(401);
  });
});
