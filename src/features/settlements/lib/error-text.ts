import { codedErrorText } from '@/lib/api-error';

// Stable refusal codes of the wallet-svc settlement routes
export const settlementErrorText = codedErrorText(
  new Map([
    [
      'payment_above_outstanding',
      'số tiền lớn hơn số sàn còn phải trả, hãy kiểm tra lại hoặc xác nhận phần dư'
    ],
    ['duplicate_reference', 'mã giao dịch này đã được ghi cho sàn này rồi'],
    ['settlement_not_open', 'kỳ này đã giải ngân, không thay đổi được nữa'],
    ['settlement_underpaid', 'sàn chưa trả đủ kỳ này'],
    ['settlement_has_payments', 'kỳ này đã có khoản sàn trả nên không xoá được'],
    ['nothing_to_settle', 'sàn chưa có khoản nào phải trả trong khoảng này'],
    ['cutoff_not_past', 'ngày cuối kỳ phải trước hôm nay (UTC), hoặc để trống để tính đến bây giờ'],
    ['settlement_not_found', 'kỳ này không còn, có thể đã bị xoá'],
    ['settlement_payment_not_found', 'khoản này không còn, có thể đã được huỷ'],
    ['invalid_payment', 'số tiền, mã giao dịch hoặc ngày nhận tiền không hợp lệ']
  ])
);
