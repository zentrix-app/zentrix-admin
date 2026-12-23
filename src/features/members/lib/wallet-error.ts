import { apiErrorMessage } from '@/lib/api-error';
import { ApiError, isConflict } from '@/lib/services/base.service';

// Stable refusal codes of the wallet-svc freeze, unfreeze and adjust routes
export enum WalletCode {
  ALREADY_FROZEN = 'wallet_already_frozen',
  NOT_FROZEN = 'wallet_not_frozen',
  KEY_CONFLICT = 'idempotency_key_conflict',
  BELOW_ZERO = 'balance_below_zero',
  INVALID_REASON = 'invalid_reason',
  INVALID_ADJUSTMENT = 'invalid_adjustment',
  INVALID_KEY = 'invalid_idempotency_key'
}

const WALLET_REASON = new Map<string, string>([
  [WalletCode.ALREADY_FROZEN, 'ví đã bị khóa từ trước'],
  [WalletCode.NOT_FROZEN, 'ví đang mở, không cần mở khóa'],
  [
    WalletCode.KEY_CONFLICT,
    'yêu cầu này trùng với một lần điều chỉnh khác. Hãy đóng hộp này và xem Sổ cái trước khi điều chỉnh tiếp'
  ],
  [WalletCode.BELOW_ZERO, 'số dư khả dụng không đủ để trừ số tiền này'],
  [WalletCode.INVALID_REASON, 'lý do không được để trống và tối đa 500 ký tự'],
  [WalletCode.INVALID_ADJUSTMENT, 'số tiền phải khác 0, không quá lớn và có tối đa 6 số lẻ'],
  [WalletCode.INVALID_KEY, 'yêu cầu không hợp lệ. Hãy đóng hộp này rồi mở lại']
]);

const ALREADY_DONE = new Set<string>([WalletCode.ALREADY_FROZEN, WalletCode.NOT_FROZEN]);

// The wallet is already in the wanted state; a conflict without a code can mean nothing else
export const isFreezeDone = (err: unknown): boolean =>
  isConflict(err) && (!err.code || ALREADY_DONE.has(err.code));

// Vietnamese reason of a refused wallet action
export function walletErrorText(err: unknown, fallback: string): string {
  const reason = err instanceof ApiError && err.code ? WALLET_REASON.get(err.code) : undefined;
  return reason ? `${fallback}: ${reason}` : apiErrorMessage(err, fallback);
}
