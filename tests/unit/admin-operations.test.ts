import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { NextRequest } from 'next/server';
import {
  AdjustDirection,
  isOutcomeUnknown,
  previewAdjustment
} from '@/features/members/lib/adjustment';
import { countAttention } from '@/features/navigation/use-nav-counts';
import { toLedgerEntry, toWalletAccount } from '@/features/wallet/api/account-mapper';
import {
  WalletAccountStatus,
  WithdrawalSource,
  WithdrawalStatus
} from '@/features/wallet/api/types';
import { toWithdrawalView } from '@/features/withdrawals/api/mapper';
import { ChainState, WithdrawalTab } from '@/features/withdrawals/types';
import { formatDecimal, fromMicro, toMicro } from '@/lib/decimal';
import { createProxyHandler, createRouteHandlers } from '@/lib/gateway/generic-proxy';
import { newIdempotencyKey } from '@/lib/idempotency';
import type { AdminWithdrawalRaw } from '@/lib/services/admin.types';
import { ApiError } from '@/lib/services/base.service';
import { walletService } from '@/lib/services/wallet.service';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

interface Call {
  url: string;
  method?: string;
  body?: string;
  auth: string | null;
}

function stubFetch(reply: () => Response = () => Response.json({ success: true, data: {} })) {
  const calls: Call[] = [];
  globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
    calls.push({
      url: String(url).replace(/^https?:\/\/[^/]+/, ''),
      method: init?.method,
      body: init?.body ? await new Response(init.body).text() : undefined,
      auth: new Headers(init?.headers).get('authorization')
    });
    return reply();
  }) as unknown as typeof fetch;
  return calls;
}

const withdrawal = (over: Partial<AdminWithdrawalRaw>): AdminWithdrawalRaw =>
  ({
    id: '00000000-0000-0000-0000-0000deadbeef',
    tenant_id: 't1',
    tenant_code: 'sim',
    tenant_user_id: 'u1',
    user_name: 'Trần Lan',
    user_email: 'lan@example.test',
    role: 'F1',
    amount: '150',
    fee: '0.2',
    receive_amount: '149.8',
    network: 'BEP20',
    wallet_address: '0xabc',
    status: WithdrawalStatus.PENDING_APPROVAL,
    tx_hash: null,
    requested_at: '2026-12-22T00:00:00Z',
    broadcast_at: null,
    payout: null,
    ...over
  }) as AdminWithdrawalRaw;

describe('withdrawal approval', () => {
  it('keeps PENDING_APPROVAL apart from NEEDS_REVIEW', () => {
    const waiting = toWithdrawalView(withdrawal({ source: 'AUTO' }), new Map());
    expect(waiting.tab).toBe(WithdrawalTab.APPROVAL);
    expect(waiting.chain.state).toBe(ChainState.NOT_SENT);
    expect([waiting.approvable, waiting.settleable]).toEqual([true, false]);
    expect(waiting.source).toBe(WithdrawalSource.AUTO);
    expect(waiting.tenantId).toBe('t1');

    const review = toWithdrawalView(
      withdrawal({ status: WithdrawalStatus.NEEDS_REVIEW }),
      new Map()
    );
    expect(review.tab).toBe(WithdrawalTab.REVIEW);
    expect([review.approvable, review.settleable]).toEqual([false, true]);
    expect(review.source).toBe(WithdrawalSource.MANUAL);
  });

  it('counts both statuses that wait for an admin', () => {
    expect(
      countAttention([
        { status: 'PENDING_APPROVAL', count: 2, amount: '300' },
        { status: 'NEEDS_REVIEW', count: 1, amount: '5' },
        { status: 'PENDING', count: 9, amount: '90' }
      ])
    ).toBe(3);
  });

  it('calls approve without a body and reject with a reason', async () => {
    const calls = stubFetch();
    await walletService.approveWithdrawal('w1');
    await walletService.rejectWithdrawal('w1', 'sai ví');
    expect(calls.map((c) => [c.method, c.url, c.body])).toEqual([
      ['POST', '/api/wallet/withdrawals/w1/approve', undefined],
      ['POST', '/api/wallet/withdrawals/w1/reject', '{"reason":"sai ví"}']
    ]);
  });
});

describe('wallet account', () => {
  it('reads the freeze state and its reason', () => {
    const raw = {
      id: 'a',
      currency: 'USD',
      available_balance: '-1.5',
      pending_balance: '0',
      held_balance: '0',
      total_withdrawn: '0'
    };
    const frozen = toWalletAccount({ ...raw, status: 'FROZEN', frozen_reason: 'nghi gian lận' });
    expect(frozen.status).toBe(WalletAccountStatus.FROZEN);
    expect(frozen.frozenReason).toBe('nghi gian lận');
    expect(toWalletAccount({ ...raw, status: 'ACTIVE' }).frozenReason).toBeUndefined();
  });

  it('derives the ledger direction from the before/after pairs', () => {
    const entry = toLedgerEntry({
      id: 'l',
      type: 'WITHDRAW_HOLD',
      amount: '10.1',
      available_before: '30.3',
      available_after: '20.2',
      pending_before: '0',
      pending_after: '10.1',
      held_before: '4.5',
      held_after: '4.5',
      reference_type: 'WITHDRAWAL',
      reference_id: 'w1',
      ref: 'w1',
      reason: '',
      created_at: '2026-12-22T00:00:00Z'
    });
    expect([entry.availableChange, entry.pendingChange, entry.heldChange]).toEqual([
      '-10.1',
      '10.1',
      '0'
    ]);
  });

  it('sends the signed amount and the idempotency key', async () => {
    const calls = stubFetch();
    await walletService.adjustBalance({
      tenantId: 't1',
      tenantUserId: 'u1',
      amount: '-5.25',
      reason: 'bù sai lệch',
      idempotencyKey: 'k1'
    });
    expect(calls[0].url).toBe('/api/wallet/accounts/t1/u1/adjust');
    expect(JSON.parse(calls[0].body ?? '')).toEqual({
      amount: '-5.25',
      reason: 'bù sai lệch',
      idempotency_key: 'k1'
    });
  });
});

describe('balance adjustment', () => {
  it('computes before and after exactly', () => {
    const p = previewAdjustment('0.1', AdjustDirection.CREDIT, '0.2');
    expect(p && fromMicro(p.after)).toBe('0.3');
    expect(p?.amount).toBe('0.2');
  });

  it('blocks only debits that leave the balance negative', () => {
    expect(previewAdjustment('5', AdjustDirection.DEBIT, '5')?.overdraws).toBe(false);
    expect(previewAdjustment('5', AdjustDirection.DEBIT, '5.000001')?.overdraws).toBe(true);
    expect(previewAdjustment('-5', AdjustDirection.CREDIT, '1')?.overdraws).toBe(false);
  });

  it('refuses zero, signs, commas and more than 6 decimals', () => {
    for (const text of ['', '0', '-1', '1,5', '1.0000001', '1e3', 'abc']) {
      expect(previewAdjustment('5', AdjustDirection.CREDIT, text)).toBeNull();
    }
  });

  it('treats everything but a 4xx as an unknown outcome', () => {
    const failed = (statusCode: number) => new ApiError({ message: 'x', statusCode });
    expect(isOutcomeUnknown(failed(422))).toBe(false);
    expect(isOutcomeUnknown(failed(502))).toBe(true);
    expect(isOutcomeUnknown(new TypeError('Failed to fetch'))).toBe(true);
  });

  it('makes distinct keys within the 64-character column', () => {
    const keys = new Set(Array.from({ length: 50 }, newIdempotencyKey));
    expect(keys.size).toBe(50);
    expect([...keys][0]).toMatch(/^[0-9a-f]{32}$/);
  });

  it('formats decimals without losing small amounts', () => {
    expect(formatDecimal('1234.5')).toBe('1,234.50');
    expect(formatDecimal('-0.000001', true)).toBe('−0.000001');
    expect(formatDecimal('3', true)).toBe('+3.00');
    expect(toMicro('1.2.3')).toBeNull();
  });
});

describe('proxy write methods', () => {
  const ORIGIN = 'http://localhost:3001';
  const configuredOrigin = process.env.ADMIN_APP_ORIGIN;
  beforeEach(() => {
    process.env.ADMIN_APP_ORIGIN = ORIGIN;
  });
  afterEach(() => {
    if (configuredOrigin === undefined) delete process.env.ADMIN_APP_ORIGIN;
    else process.env.ADMIN_APP_ORIGIN = configuredOrigin;
  });

  const handlers = createRouteHandlers(
    createProxyHandler({ name: 'test', baseUrl: 'http://backend', prefix: '/api/v1/auth/admin' })
  );
  const run = (method: 'PUT' | 'PATCH' | 'DELETE', body?: string) =>
    handlers[method](
      new NextRequest('http://localhost:3001/api/auth/admin/tenants/t1/connection', {
        method,
        body,
        // The gateway only accepts writes a same-origin page would send
        headers: {
          cookie: 'zentrix_admin_access_token=tok',
          origin: ORIGIN,
          'content-type': 'application/json'
        }
      }),
      { params: Promise.resolve({ path: ['tenants', 't1', 'connection'] }) }
    );

  it('forwards method, body and the session token', async () => {
    const calls = stubFetch();
    await run('PUT', '{"enabled":false}');
    await run('PATCH', '{"name":"A"}');
    await run('DELETE');
    expect(calls.map((c) => [c.method, c.body])).toEqual([
      ['PUT', '{"enabled":false}'],
      ['PATCH', '{"name":"A"}'],
      ['DELETE', undefined]
    ]);
    expect(new Set(calls.map((c) => c.auth))).toEqual(new Set(['Bearer tok']));
    expect(calls[0].url).toBe('/api/v1/auth/admin/tenants/t1/connection');
  });

  it('passes an empty 204 through', async () => {
    stubFetch(() => new Response(null, { status: 204 }));
    expect((await run('DELETE')).status).toBe(204);
  });

  it('keeps no-store on a one-time secret', async () => {
    stubFetch(() =>
      Response.json(
        { success: true, data: { webhook_secret: 's' } },
        { headers: { 'Cache-Control': 'no-store' } }
      )
    );
    expect((await run('PUT', '{}')).headers.get('cache-control')).toBe('no-store');
  });

  it('keeps the backend status and message on a rule error', async () => {
    stubFetch(() => Response.json({ success: false, message: 'too low' }, { status: 422 }));
    const res = await run('PATCH', '{}');
    expect(res.status).toBe(422);
    expect((await res.json()).error.message).toBe('too low');
  });
});
