import { afterEach, describe, expect, it } from 'bun:test';
import { toAgent } from '@/features/agents/api/mapper';
import { r1Text, r2Text } from '@/features/agents/utils';
import {
  canOverrideCheck,
  classifySettleError,
  handleSettleError,
  isProven,
  SettleFailure,
  settleReason,
  type SettleProblem
} from '@/features/withdrawals/lib/settle-error';
import { SettleCode } from '@/features/withdrawals/lib/settle-codes';
import { buildUpstreamTarget } from '@/lib/gateway/upstream-url';
import type { AdminAgentRaw } from '@/lib/services/admin.types';
import { ApiError } from '@/lib/services/base.service';
import { walletService } from '@/lib/services/wallet.service';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const fail = (statusCode: number, message: string) =>
  classifySettleError(new ApiError({ statusCode, message }));

describe('settle errors', () => {
  it('tells the refund answers apart', () => {
    expect(fail(409, 'refund refused: the transfer succeeded on chain')).toBe(SettleFailure.PAID);
    expect(fail(409, 'refund refused: the transfer is not on chain yet but can still land')).toBe(
      SettleFailure.PENDING
    );
    expect(fail(503, 'cannot read the blockchain')).toBe(SettleFailure.CHAIN_UNREADABLE);
    expect(
      fail(409, 'withdrawal cannot be settled in its current state: cannot fail withdrawal')
    ).toBe(SettleFailure.STALE);
  });

  it('keeps an approval refusal in the dialog and never calls it stale', () => {
    const locked = 'account is locked: the member, user or tenant is not active';
    expect(fail(422, locked)).toBe(SettleFailure.REFUSED);
    expect(settleReason(locked)).toContain('đang bị khóa');
    expect(fail(409, 'some new rule')).toBe(SettleFailure.REFUSED);
    expect(settleReason('some new rule')).toBe('some new rule');
    expect(classifySettleError(new Error('offline'))).toBe(SettleFailure.OTHER);
  });

  it('explains a payout wallet that was just added, with or without the code', () => {
    const message = 'payout wallet was added recently and cannot be used yet';
    expect(fail(422, message)).toBe(SettleFailure.REFUSED);
    expect(settleReason(message)).toContain('ví nhận tiền mới được thêm');
    expect(settleReason('x', 'payout_wallet_cooling_down')).toContain('ví nhận tiền mới');
  });

  it('explains that another admin must approve a withdrawal you created', () => {
    const own = 'you created this withdrawal for the member, another admin must approve it';
    expect(fail(403, own)).toBe(SettleFailure.REFUSED);
    expect(settleReason(own)).toContain('quản trị viên khác duyệt');
    expect(fail(403, 'access denied')).toBe(SettleFailure.OTHER);
  });

  it('offers no override once the chain has proven the result', () => {
    const allowed = (failure: SettleProblem['failure']) =>
      canOverrideCheck({ failure, reason: '' });
    expect(fail(409, 'confirmation refused: the transaction failed on chain')).toBe(
      SettleFailure.UNPAID
    );
    expect([SettleFailure.PAID as const, SettleFailure.UNPAID as const].map(allowed)).toEqual([
      false,
      false
    ]);
    expect(
      [SettleFailure.REFUSED as const, SettleFailure.CHAIN_UNREADABLE as const].map(allowed)
    ).toEqual([true, true]);
    expect(settleReason('confirmation refused: the transfer is not final yet')).not.toContain(
      'lỗi'
    );
    expect(settleReason('confirmation refused: wrong amount')).toBe('wrong amount');
  });

  it('waits for the transfer to expire instead of offering an override', () => {
    const text = 'refund refused: the transfer is not on chain yet but can still land';
    const problem: SettleProblem = {
      failure: SettleFailure.PENDING,
      reason: settleReason(text)
    };
    expect(problem.reason).toContain('chờ hết hạn giao dịch');
    expect([canOverrideCheck(problem), isProven(problem)]).toEqual([false, false]);
  });

  it('prefers the stable code over the message', () => {
    const coded = (statusCode: number, code: string, message = 'reworded') =>
      new ApiError({ statusCode, message, error: { message, code } });
    const cases: [number, string, SettleFailure][] = [
      [409, 'transfer_can_still_land', SettleFailure.PENDING],
      [409, 'transaction_not_final', SettleFailure.PENDING],
      [409, 'transfer_paid', SettleFailure.PAID],
      [409, 'transaction_failed', SettleFailure.UNPAID],
      [409, 'withdrawal_state_changed', SettleFailure.STALE],
      [409, 'payment_mismatch', SettleFailure.REFUSED],
      [403, 'own_withdrawal', SettleFailure.REFUSED],
      [503, 'chain_unreadable', SettleFailure.CHAIN_UNREADABLE],
      [409, 'payout_vault_unverifiable', SettleFailure.REFUSED],
      [503, 'payout_unreadable', SettleFailure.PENDING],
      [503, 'SERVICE_UNAVAILABLE', SettleFailure.OTHER],
      [409, 'brand_new_code', SettleFailure.REFUSED]
    ];
    for (const [status, code, failure] of cases) {
      expect(classifySettleError(coded(status, code))).toBe(failure);
    }
    const clash = coded(409, 'payment_mismatch', 'the transfer succeeded on chain');
    expect(classifySettleError(clash)).toBe(SettleFailure.REFUSED);
    expect(settleReason('reworded', 'transfer_can_still_land')).toContain('chờ hết hạn giao dịch');
    expect(settleReason('new rule', 'brand_new_code')).toBe('new rule');
  });

  it('lets nobody override an unreadable payout record', () => {
    const problem = (code: string, statusCode: number) =>
      handleSettleError(
        new ApiError({ statusCode, message: 'reworded', error: { code } }),
        'WD-1',
        'x',
        () => {}
      )!;
    const unreadable = problem('payout_unreadable', 503);
    expect(canOverrideCheck(unreadable)).toBe(false);
    expect(unreadable.reason).toContain('thử lại sau');
    const vault = problem('payout_vault_unverifiable', 409);
    expect([canOverrideCheck(vault), vault.code]).toEqual([true, SettleCode.VAULT_UNVERIFIABLE]);
  });

  it('adds what the vault answered, only in its exact wording', () => {
    const base = 'confirmation refused: the transaction is not on chain';
    const reason = (tail: string) => settleReason(base + tail, 'transaction_not_found');
    expect(reason('; the vault says that this withdrawal is paid')).toEndWith('đã được trả');
    expect(reason('; the vault says that this withdrawal is not paid')).toEndWith('chưa được trả');
    expect(reason('; the vault says maybe')).toBe('không thấy giao dịch này trên blockchain');
  });

  it('reads the code from a gateway answer', async () => {
    const error = { message: 'reworded', status: 409, code: 'transfer_can_still_land' };
    globalThis.fetch = (async () =>
      Response.json({ success: false, error }, { status: 409 })) as unknown as typeof fetch;
    const err = await walletService.failWithdrawal('w1', 'r').catch((e: unknown) => e);
    expect(classifySettleError(err)).toBe(SettleFailure.PENDING);
  });

  it('sends the override only when asked', async () => {
    const bodies: unknown[] = [];
    globalThis.fetch = (async (_: string, init?: RequestInit) => {
      bodies.push(JSON.parse(String(init?.body)));
      return Response.json({ success: true, data: {} });
    }) as unknown as typeof fetch;
    await walletService.failWithdrawal('w1', 'r');
    await walletService.failWithdrawal('w1', 'r', true);
    const tx = { txHash: '0x1', blockNumber: 7 };
    await walletService.confirmWithdrawal('w1', {
      ...tx,
      overrideChainCheck: false
    });
    await walletService.confirmWithdrawal('w1', {
      ...tx,
      overrideChainCheck: true
    });
    expect(bodies).toEqual([
      { reason: 'r' },
      { reason: 'r', override_chain_check: true },
      { tx_hash: '0x1', block_number: 7 },
      { tx_hash: '0x1', block_number: 7, override_chain_check: true }
    ]);
  });
});

describe('absent rates', () => {
  it('say who keeps the money instead of showing a default', () => {
    const raw = {
      name: 'A B',
      tenant_user_id: 'u',
      trend: [],
      top_traders: [],
      r1: null
    };
    const agent = toAgent(raw as unknown as AdminAgentRaw);
    expect([r1Text(agent.r1Pct), r2Text(agent.r2Pct)]).toEqual([
      'Chưa đặt, F0 giữ 100%',
      'Chưa đặt, F1 giữ cả phần của nhánh'
    ]);
  });
});

describe('trade tickets in the gateway', () => {
  const config = {
    name: 't',
    baseUrl: 'http://backend',
    prefix: '/api/v1/admin'
  };

  it('refuses unusual characters in a path and keeps them exact in a query', () => {
    for (const ticket of ['A#1', 'A+1', 'A=1', 'A 1']) {
      expect(buildUpstreamTarget(config, ['trades', ticket], new URLSearchParams())).toBeNull();
      const target = buildUpstreamTarget(config, ['trades'], new URLSearchParams({ q: ticket }));
      expect(target?.url.searchParams.get('q')).toBe(ticket);
      expect(target?.url.hash).toBe('');
    }
  });
});
