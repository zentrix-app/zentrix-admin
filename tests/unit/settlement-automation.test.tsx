import { afterEach, describe, expect, it } from 'bun:test';
import { toSettlement } from '@/features/settlements/api/mapper';
import { settlementService } from '@/features/settlements/api/service';
import { SettlementSource, type SolvencyDto } from '@/features/settlements/api/types';
import { isChainLate } from '@/features/settlements/lib/chain';
import { vaultShortfall } from '@/features/settlements/lib/money';
import { brokerWalletSchema } from '@/features/settlements/lib/schema';
import {
  daysInText,
  mismatchDays,
  reconciliationHref
} from '@/features/settlements/lib/statement-mismatch';
import { ApiError } from '@/lib/services/base.service';
import type { SettlementRaw } from '@/lib/services/finance.types';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const payment = {
  id: 'p1',
  amount_usd: '5',
  reference: 'FT1',
  note: '',
  paid_at: '2026-12-22T03:00:00Z',
  created_at: '2026-12-22T03:00:00Z'
};

const raw: SettlementRaw = {
  id: 's1',
  tenant_id: 't1',
  tenant_code: 'acme',
  cutoff: '2026-12-21T00:00:00Z',
  status: 'OPEN',
  expected_usd: '10',
  paid_usd: '5',
  carried_usd: '0',
  outstanding_usd: '5',
  trade_count: 1,
  clawback_count: 0,
  note: '',
  created_at: '2026-12-22T03:00:00Z',
  released_at: null,
  payments: [payment]
};

describe('a settlement', () => {
  it('from an older backend was made and paid by hand', () => {
    const s = toSettlement(raw);
    expect(s.source).toBe(SettlementSource.MANUAL);
    expect(s.payments[0].txHash).toBeUndefined();
  });

  it('gets a hash an explorer can open from the upper-cased reference', () => {
    const hash = `0x${'ab'.repeat(32)}`;
    const chain = { ...payment, reference: hash.toUpperCase(), deposit_id: 'd1' };
    expect(toSettlement({ ...raw, payments: [chain] }).payments[0].txHash).toBe(hash);
  });
});

describe('a statement mismatch', () => {
  const refusal = (code: string, message: string) =>
    new ApiError({ statusCode: 409, message, error: { code } });

  it('names each real day once, in order', () => {
    expect(daysInText('differs on 2026-12-20, 2026-12-18 and 2026-12-20')).toEqual([
      '2026-12-18',
      '2026-12-20'
    ]);
    expect(daysInText('2026-02-31, 12026-12-20, none')).toEqual([]);
  });

  it('is told apart from any other refusal, even without a day', () => {
    expect(mismatchDays(refusal('statement_mismatch', 'on 2026-12-20'))).toEqual(['2026-12-20']);
    expect(mismatchDays(refusal('statement_mismatch', 'differs'))).toEqual([]);
    expect(mismatchDays(refusal('settlement_underpaid', 'on 2026-12-20'))).toBeUndefined();
    expect(reconciliationHref('2026-12-20')).toBe('/reconciliation?date=2026-12-20');
  });

  it('is overridden only when a reason is sent', async () => {
    const bodies: unknown[] = [];
    globalThis.fetch = (async (_url: string, init?: RequestInit) => {
      bodies.push(init?.body);
      return Response.json({ success: true, data: raw });
    }) as unknown as typeof fetch;
    await settlementService.release('s1');
    await settlementService.release('s1', 'checked');
    expect(bodies).toEqual([undefined, '{"override_reason":"checked"}']);
  });
});

describe('the vault after a release', () => {
  const release = { amountUsd: '30.5', alreadyAvailableUsd: '0', recalledUsd: '0' };
  const short = (vaultUsdt?: string) =>
    vaultShortfall({ vaultUsdt, payableUsd: '100' } as SolvencyDto, release);

  it('is short only below what members can withdraw plus the released money', () => {
    expect(short('130.499999')).toBe('0.000001');
    expect(short('130.5')).toBeUndefined();
  });

  it('is not called short while a figure is unknown', () => {
    expect(short(undefined)).toBeUndefined();
    expect(vaultShortfall(undefined, release)).toBeUndefined();
    expect(
      vaultShortfall({ vaultUsdt: '0', payableUsd: '100' } as SolvencyDto, undefined)
    ).toBeUndefined();
  });
});

it('accepts a full wallet address only', () => {
  const valid = (address: string) => brokerWalletSchema.safeParse({ address, label: '' }).success;
  const hex = 'aB'.repeat(20);
  expect(valid(` 0x${hex} `)).toBe(true);
  for (const bad of ['', hex, `0x${hex.slice(1)}`, `0x${hex}0`, `0x${hex.slice(1)}g`])
    expect(valid(bad)).toBe(false);
});

it('warns about the chain after ten minutes without a read', () => {
  const now = Date.parse('2026-12-20T10:10:00Z');
  expect(isChainLate('2026-12-20T10:00:00Z', now)).toBe(false);
  expect(isChainLate('2026-12-20T09:59:59Z', now)).toBe(true);
  expect(isChainLate(undefined, now)).toBe(true);
});
