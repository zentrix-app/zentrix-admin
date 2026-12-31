export enum SettleFailure {
  // Somebody already moved this withdrawal
  STALE = 'STALE',
  // The transfer is proven successful, so a refund would pay twice
  PAID = 'PAID',
  // The transfer is proven failed, so it cannot be confirmed
  UNPAID = 'UNPAID',
  // Only waiting settles it, so nobody may override
  PENDING = 'PENDING',
  // The backend refused and said why
  REFUSED = 'REFUSED',
  CHAIN_UNREADABLE = 'CHAIN_UNREADABLE',
  OTHER = 'OTHER'
}

// Stable refusal codes of wallet-svc
export enum SettleCode {
  STATE_CHANGED = 'withdrawal_state_changed',
  TRANSFER_PAID = 'transfer_paid',
  CAN_STILL_LAND = 'transfer_can_still_land',
  NOT_FINAL = 'transaction_not_final',
  TX_FAILED = 'transaction_failed',
  TX_NOT_FOUND = 'transaction_not_found',
  PAYMENT_MISMATCH = 'payment_mismatch',
  NO_PAYOUT_RECORD = 'payout_record_missing',
  VAULT_UNVERIFIABLE = 'payout_vault_unverifiable',
  PAYOUT_UNREADABLE = 'payout_unreadable',
  CHAIN_UNREADABLE = 'chain_unreadable',
  OVERRIDE_DENIED = 'override_needs_super_admin',
  OWN_WITHDRAWAL = 'own_withdrawal',
  MEMBER_SUSPENDED = 'member_suspended',
  WALLET_FROZEN = 'wallet_frozen',
  NEGATIVE_BALANCE = 'negative_balance',
  WITHDRAWALS_DISABLED = 'withdrawals_disabled',
  ABOVE_MAX = 'above_max_amount',
  ABOVE_OPERATOR_LIMIT = 'above_operator_limit',
  KYC_REQUIRED = 'kyc_required',
  WALLET_COOLING_DOWN = 'payout_wallet_cooling_down'
}

// Codes missing here are plain refusals
export const CODE_FAILURE: Partial<Record<SettleCode, SettleFailure>> = {
  [SettleCode.STATE_CHANGED]: SettleFailure.STALE,
  [SettleCode.TRANSFER_PAID]: SettleFailure.PAID,
  [SettleCode.TX_FAILED]: SettleFailure.UNPAID,
  [SettleCode.CAN_STILL_LAND]: SettleFailure.PENDING,
  [SettleCode.NOT_FINAL]: SettleFailure.PENDING,
  [SettleCode.PAYOUT_UNREADABLE]: SettleFailure.PENDING,
  [SettleCode.CHAIN_UNREADABLE]: SettleFailure.CHAIN_UNREADABLE
};

export const CODE_REASON: Record<SettleCode, string> = {
  [SettleCode.STATE_CHANGED]: 'lệnh đã được xử lý trước đó',
  [SettleCode.TRANSFER_PAID]: 'giao dịch đã thành công trên blockchain',
  [SettleCode.CAN_STILL_LAND]:
    'giao dịch của lệnh này vẫn có thể thành công, chờ hết hạn giao dịch rồi thử lại',
  [SettleCode.NOT_FINAL]: 'giao dịch chưa đủ block để chắc chắn, thử lại sau một phút',
  [SettleCode.TX_FAILED]: 'giao dịch này đã thất bại trên blockchain',
  [SettleCode.TX_NOT_FOUND]: 'không thấy giao dịch này trên blockchain',
  [SettleCode.PAYMENT_MISMATCH]: 'giao dịch này không phải là khoản trả cho lệnh rút này',
  [SettleCode.NO_PAYOUT_RECORD]: 'hệ thống chi trả không có dữ liệu của lệnh này để kiểm tra',
  [SettleCode.VAULT_UNVERIFIABLE]:
    'hệ thống không biết lệnh này đã ký cho vault nào, hoặc vault đó ở chain khác, nên không tự kiểm tra được',
  [SettleCode.PAYOUT_UNREADABLE]:
    'chưa đọc được dữ liệu chi trả nên chưa biết giao dịch còn có thể thành công hay không, thử lại sau ít phút',
  [SettleCode.CHAIN_UNREADABLE]: 'không đọc được blockchain lúc này',
  [SettleCode.OVERRIDE_DENIED]: 'chỉ quản trị cấp cao được bỏ qua kiểm tra blockchain',
  [SettleCode.OWN_WITHDRAWAL]:
    'bạn là người tạo lệnh này hoặc đã bật rút tự động cho thành viên nên cần quản trị viên khác duyệt',
  [SettleCode.MEMBER_SUSPENDED]: 'thành viên, tài khoản đăng nhập hoặc sàn đang bị khóa',
  [SettleCode.WALLET_FROZEN]: 'ví của người rút đang bị khóa',
  [SettleCode.NEGATIVE_BALANCE]: 'số dư của người rút đang âm',
  [SettleCode.WITHDRAWALS_DISABLED]: 'chức năng rút tiền đang tạm tắt',
  [SettleCode.ABOVE_MAX]: 'số tiền vượt mức tối đa cho một lệnh rút',
  [SettleCode.ABOVE_OPERATOR_LIMIT]:
    'số tiền vượt mức tài khoản vận hành được duyệt, cần quản trị cấp cao duyệt',
  [SettleCode.KYC_REQUIRED]: 'thành viên chưa xác minh danh tính',
  [SettleCode.WALLET_COOLING_DOWN]:
    'ví nhận tiền mới được thêm nên chưa dùng được, hãy chờ hết thời gian khoá rồi duyệt lại'
};

// Fallback for a backend that sends no code yet; the first match wins
const TEXT_CODE: [string, SettleCode][] = [
  ['cannot be settled in its current state', SettleCode.STATE_CHANGED],
  ['can still land', SettleCode.CAN_STILL_LAND],
  ['payout is still in progress', SettleCode.CAN_STILL_LAND],
  ['is not final yet', SettleCode.NOT_FINAL],
  ['the transfer succeeded on chain', SettleCode.TRANSFER_PAID],
  ['the transaction failed on chain', SettleCode.TX_FAILED],
  ['the transaction is not on chain', SettleCode.TX_NOT_FOUND],
  ['did not pay this withdrawal', SettleCode.PAYMENT_MISMATCH],
  ['no record of this withdrawal', SettleCode.NO_PAYOUT_RECORD],
  ['vault this payout was signed for is not recorded', SettleCode.VAULT_UNVERIFIABLE],
  ['cannot read the payout record', SettleCode.PAYOUT_UNREADABLE],
  ['cannot read the blockchain', SettleCode.CHAIN_UNREADABLE],
  ['you created this withdrawal', SettleCode.OWN_WITHDRAWAL],
  ['account is locked', SettleCode.MEMBER_SUSPENDED],
  ['wallet account is frozen', SettleCode.WALLET_FROZEN],
  ['negative balance', SettleCode.NEGATIVE_BALANCE],
  ['withdrawals are temporarily disabled', SettleCode.WITHDRAWALS_DISABLED],
  ['payout wallet was added recently', SettleCode.WALLET_COOLING_DOWN]
];

const KNOWN = new Set<string>(Object.values(SettleCode));
const isSettleCode = (code: string | undefined): code is SettleCode => !!code && KNOWN.has(code);

// A code the backend sent always wins; text is read only when there is none
export function settleCodeOf(code: string | undefined, message: string): SettleCode | undefined {
  if (code) return isSettleCode(code) ? code : undefined;
  return TEXT_CODE.find(([fragment]) => message.includes(fragment))?.[1];
}

// wallet-svc sends the vault's own answer only inside the message of a refused confirmation
const VAULT_ANSWER: [string, string][] = [
  ['the vault says that this withdrawal is paid', 'vault báo lệnh này đã được trả'],
  ['the vault says that this withdrawal is not paid', 'vault báo lệnh này chưa được trả']
];

export const vaultAnswerOf = (message: string): string | undefined =>
  VAULT_ANSWER.find(([fragment]) => message.endsWith(fragment))?.[1];
