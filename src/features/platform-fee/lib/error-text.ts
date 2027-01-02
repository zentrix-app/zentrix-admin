import { codedErrorText } from '@/lib/api-error';

// Stable refusal codes of the wallet-svc platform fee and transfer routes
export const platformFeeErrorText = codedErrorText(
  new Map([
    ['invalid_platform_fee_rate', 'symbol hoặc mức phí không hợp lệ'],
    ['platform_fee_rate_not_found', 'mức này không còn, có thể quản trị khác đã bỏ'],
    ['tenant_not_found', 'sàn này không còn'],
    ['invalid_platform_transfer', 'số tiền, địa chỉ ví, mã giao dịch hoặc giờ chuyển không hợp lệ'],
    [
      'platform_balance_too_low',
      'số tiền lớn hơn số dư ví Zentrix hiện có, số dư có thể vừa thay đổi'
    ],
    ['duplicate_tx_hash', 'mã giao dịch này đã được ghi rồi'],
    ['platform_transfer_voided', 'lần chuyển này đã được huỷ trước đó'],
    ['platform_transfer_not_found', 'không tìm thấy lần chuyển này'],
    ['invalid_note', 'ghi chú không hợp lệ'],
    ['invalid_reason', 'lý do không hợp lệ']
  ])
);
