import { describe, expect, it } from 'bun:test';
import { isFreezeDone, walletErrorText } from '@/features/members/lib/wallet-error';
import { ApiError } from '@/lib/services/base.service';

const refused = (statusCode: number, code?: string) =>
  new ApiError({ statusCode, message: 'english', error: { message: 'english', code } });

describe('wallet refusals', () => {
  it('treats only an already reached state as done', () => {
    expect(isFreezeDone(refused(409, 'wallet_already_frozen'))).toBe(true);
    expect(isFreezeDone(refused(409, 'wallet_not_frozen'))).toBe(true);
    expect(isFreezeDone(refused(409))).toBe(true);
    expect(isFreezeDone(refused(409, 'something_else'))).toBe(false);
    expect(isFreezeDone(refused(422, 'wallet_frozen'))).toBe(false);
  });

  it('explains every coded refusal in Vietnamese', () => {
    const cases: [number, string, string][] = [
      [409, 'idempotency_key_conflict', 'xem Sổ cái'],
      [422, 'balance_below_zero', 'không đủ'],
      [400, 'invalid_reason', '500 ký tự'],
      [400, 'invalid_adjustment', '6 số lẻ'],
      [400, 'invalid_idempotency_key', 'mở lại']
    ];
    for (const [status, code, text] of cases) {
      const shown = walletErrorText(refused(status, code), 'Thất bại');
      expect(shown).toContain(text);
      expect(shown).not.toContain('english');
    }
  });

  it('falls back to the status when there is no code', () => {
    expect(walletErrorText(refused(403), 'Thất bại')).toBe('Bạn không có quyền làm việc này');
    expect(walletErrorText(refused(422), 'Thất bại')).toBe('Thất bại: english');
    expect(walletErrorText(new Error('offline'), 'Thất bại')).toBe('Thất bại');
  });
});
