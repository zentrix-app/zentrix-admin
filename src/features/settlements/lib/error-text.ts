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
    ['invalid_payment', 'số tiền, mã giao dịch hoặc ngày nhận tiền không hợp lệ'],
    [
      'payment_from_chain',
      'hệ thống đã tự đọc giao dịch này từ blockchain, không ghi tay và không huỷ được'
    ],
    ['statement_mismatch', 'sao kê của một số ngày trong kỳ khác lệnh đã ghi nhận'],
    ['invalid_settlement_mode', 'cách đối soát không hợp lệ'],
    ['treasury_not_configured', 'máy chủ chưa có địa chỉ ví nhận nên chưa dùng được Realtime'],
    ['tenant_not_found', 'sàn này không còn'],
    ['invalid_broker_wallet', 'địa chỉ ví hoặc tên gợi nhớ không hợp lệ'],
    ['broker_wallet_taken', 'ví này đã được đăng ký, mỗi ví chỉ thuộc một sàn'],
    ['broker_wallet_not_found', 'ví này không còn, có thể đã được gỡ'],
    ['deposit_not_found', 'không tìm thấy khoản này'],
    ['deposit_state_conflict', 'khoản này vừa đổi trạng thái, hãy xem lại danh sách']
  ])
);
