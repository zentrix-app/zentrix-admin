import { describe, expect, it } from 'bun:test';
import { mapCurrentAdmin } from '@/features/team/utils/access';
import { HotWalletState, hotWalletState } from '@/features/tenants/utils/hot-wallet-state';
import { defaultRetry, isAccessDenied, retryUpTo } from '@/lib/query-retry';
import { getQueryClient } from '@/lib/query-client';
import { ApiError } from '@/lib/services/base.service';

const failed = (statusCode: number) => new ApiError({ statusCode, message: 'x' });
const admin = (role: string, all_tenants: boolean) =>
  mapCurrentAdmin({ id: 'a', email: 'a@b.co', name: 'A', role, all_tenants, tenant_ids: [] });

describe('query retries', () => {
  it('knows a refused request from a broken one', () => {
    expect([401, 403, 404, 500, 502].map((s) => isAccessDenied(failed(s)))).toEqual([
      true,
      true,
      false,
      false,
      false
    ]);
    expect(isAccessDenied(new Error('offline'))).toBe(false);
  });

  it('retries a broken request in the browser but never a refused one', () => {
    const retry = retryUpTo(3, false);
    expect([401, 403].map((s) => retry(0, failed(s)))).toEqual([false, false]);
    expect([0, 2, 3].map((count) => retry(count, failed(502)))).toEqual([true, true, false]);
    expect(retryUpTo(3, true)(0, failed(502))).toBe(false);
  });

  it('is the default of the app query client', () => {
    expect(getQueryClient().getDefaultOptions().queries?.retry).toBe(defaultRetry);
  });
});

describe('hot wallet access', () => {
  const base = { isOpen: true, hasData: false, error: null };

  it('is refused to an operator limited to some tenants', () => {
    expect(hotWalletState({ ...base, admin: admin('OPERATOR', false) })).toBe(
      HotWalletState.FORBIDDEN
    );
    for (const reader of [admin('OPERATOR', true), admin('SUPER_ADMIN', false)]) {
      expect(hotWalletState({ ...base, admin: reader })).toBe(HotWalletState.LOADING);
    }
  });

  it('tells a missing right from a real failure', () => {
    const facts = { ...base, admin: admin('OPERATOR', true) };
    expect(hotWalletState({ ...facts, error: failed(403) })).toBe(HotWalletState.FORBIDDEN);
    expect(hotWalletState({ ...facts, error: failed(502) })).toBe(HotWalletState.ERROR);
    expect(hotWalletState({ ...facts, hasData: true })).toBe(HotWalletState.READY);
    expect(hotWalletState({ ...facts, isOpen: false })).toBe(HotWalletState.NOT_OPEN);
  });
});
