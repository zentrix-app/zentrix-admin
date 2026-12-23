import { afterEach, describe, expect, it } from 'bun:test';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/auth/[...path]/route';
import { isF0Candidate } from '@/features/tenants/api/f0-candidates';
import type { AdminMemberRaw } from '@/lib/services/admin.types';
import { fetchWithRefresh } from '@/lib/services/base.service';
import { walletService } from '@/lib/services/wallet.service';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

interface Call {
  url: string;
  body: unknown;
}

function stubFetch(...responses: Response[]): Call[] {
  const calls: Call[] = [];
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    // BaseService prefixes the app origin outside the browser
    const path = url.replace(/^https?:\/\/[^/]+/, '');
    calls.push({
      url: path,
      body: typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body
    });
    return responses.shift() ?? Response.json({ success: true, data: {} });
  }) as unknown as typeof fetch;
  return calls;
}

const refresh = (cookie?: string) =>
  POST(
    new NextRequest('http://localhost:3001/api/auth/refresh', {
      method: 'POST',
      headers: { origin: 'http://localhost:3001', ...(cookie && { cookie }) }
    }),
    { params: Promise.resolve({ path: ['refresh'] }) }
  );

describe('POST /api/auth/refresh', () => {
  it('returns 401 without a refresh cookie', async () => {
    expect((await refresh()).status).toBe(401);
  });

  it('rotates both session cookies', async () => {
    const calls = stubFetch(
      Response.json({ data: { access_token: 'new-a', refresh_token: 'new-r' } })
    );
    const res = await refresh('zentrix_admin_refresh_token=old-r');
    expect(res.status).toBe(200);
    expect(calls[0].body).toEqual({ refresh_token: 'old-r' });
    expect(res.cookies.get('zentrix_admin_access_token')?.value).toBe('new-a');
    expect(res.cookies.get('zentrix_admin_refresh_token')?.value).toBe('new-r');
  });

  it('keeps the cookies when the backend rejects the token', async () => {
    stubFetch(Response.json({ success: false }, { status: 401 }));
    const res = await refresh('zentrix_admin_refresh_token=dead-r');
    expect(res.status).toBe(401);
    expect(res.headers.get('set-cookie')).toBeNull();
  });
});

describe('admin write calls', () => {
  it('sends the on-chain tx when confirming a withdrawal', async () => {
    const calls = stubFetch();
    await walletService.confirmWithdrawal('w1', { txHash: '0xabc', blockNumber: 7 });
    expect(calls[0]).toEqual({
      url: '/api/wallet/withdrawals/w1/confirm',
      body: { tx_hash: '0xabc', block_number: 7 }
    });
  });

  it('creates the F0 through wallet-svc', async () => {
    const calls = stubFetch();
    await walletService.createF0({ tenantId: 't1', userId: 5, referralCode: 'MINH888' });
    expect(calls[0]).toEqual({
      url: '/api/wallet/tree/f0',
      body: { tenant_id: 't1', user_id: 5, referral_code: 'MINH888' }
    });
  });

  it('retries an upload once after refreshing the session', async () => {
    const calls = stubFetch(new Response(null, { status: 401 }), Response.json({}));
    expect((await fetchWithRefresh('/api/broker/reports/csv', { method: 'POST' })).status).toBe(
      200
    );
    expect(calls.map((c) => c.url)).toEqual([
      '/api/broker/reports/csv',
      '/api/auth/refresh',
      '/api/broker/reports/csv'
    ]);
  });

  it('offers only unlinked active members as F0', () => {
    const member = {
      role: 'F2',
      status: 'ACTIVE',
      parent_tenant_user_id: null,
      linked_at: null
    } as AdminMemberRaw;
    expect(isF0Candidate(member)).toBe(true);
    expect(isF0Candidate({ ...member, linked_at: '2026-01-01T00:00:00Z' })).toBe(false);
    expect(isF0Candidate({ ...member, role: 'F0' })).toBe(false);
  });
});
