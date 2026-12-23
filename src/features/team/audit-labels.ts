import { AUDIT_CATEGORY_LABEL } from './constants';

// Action codes written by backend-go and broker-connections; an unknown code is shown as is
const ACTION_LABEL = new Map<string, string>([
  ['withdrawal.request', 'Tạo lệnh rút'],
  ['withdrawal.approve', 'Duyệt lệnh rút'],
  ['withdrawal.reject', 'Từ chối lệnh rút'],
  ['withdrawal.confirm', 'Xác nhận lệnh rút thành công'],
  ['withdrawal.fail', 'Hoàn tiền lệnh rút'],
  ['wallet.freeze', 'Khoá ví'],
  ['wallet.unfreeze', 'Mở khoá ví'],
  ['wallet.adjust', 'Điều chỉnh số dư ví'],
  ['auto_withdraw.update', 'Sửa cấu hình rút tự động'],
  ['payout_wallet.register', 'Đăng ký ví nhận tiền'],
  ['payout_wallet.verify', 'Xác minh ví nhận tiền'],
  ['payout_wallet.verify_failed', 'Xác minh ví nhận tiền thất bại'],
  ['trade.ingest', 'Ghi nhận lệnh giao dịch'],
  ['trade.clawback', 'Thu hồi hoa hồng'],
  ['agreement.set_r1', 'Đặt tỷ lệ hoa hồng cho F1'],
  ['agreement.set_r2', 'Đặt tỷ lệ hoa hồng cho F2'],
  ['tree.create_f0', 'Gán tổng đại lý F0'],
  ['tree.register_trader', 'Thêm thành viên vào cây'],
  ['tree.link', 'Gắn thành viên vào tuyến trên'],
  ['statement.upload', 'Tải file sao kê lên'],
  ['statement.csv_upload', 'Tải file CSV sao kê lên'],
  ['statement.pull', 'Kéo lại sao kê từ nguồn của sàn'],
  ['statement.account_bindings', 'Gắn tài khoản giao dịch theo sao kê'],
  ['tenant.create', 'Thêm sàn'],
  ['tenant.update', 'Sửa thông tin sàn'],
  ['connection.update', 'Sửa kết nối của sàn'],
  ['connection.webhook_secret.rotate', 'Tạo khoá webhook mới'],
  ['admin.create', 'Thêm tài khoản quản trị'],
  ['admin.update', 'Sửa tài khoản quản trị'],
  ['admin.credentials.reset', 'Cấp lại thông tin đăng nhập'],
  ['admin.password.change', 'Tự đổi mật khẩu'],
  ['plan.create', 'Tạo gói dịch vụ'],
  ['plan.update', 'Sửa gói dịch vụ'],
  ['plan.archive', 'Lưu trữ gói dịch vụ'],
  ['subscription.set', 'Gán hoặc đổi gói của sàn'],
  ['subscription.cancel', 'Huỷ gói của sàn'],
  ['invoice.generate', 'Tạo hoá đơn nháp'],
  ['invoice.send', 'Phát hành hoá đơn'],
  ['invoice.void', 'Huỷ hoá đơn'],
  ['invoice.payment', 'Ghi nhận thanh toán'],
  ['flag.update', 'Bật tắt cờ tính năng'],
  ['flag.override.set', 'Đặt cờ riêng cho sàn'],
  ['flag.override.delete', 'Bỏ cờ riêng của sàn'],
  ['email.template.update', 'Sửa mẫu email'],
  ['email.template.reset', 'Khôi phục mẫu email mặc định'],
  ['email.template.toggle', 'Bật tắt loại email'],
  ['email.settings.update', 'Đổi người gửi email'],
  ['email.test', 'Gửi thử email'],
  ['email.resend', 'Gửi lại email']
]);

export const auditActionLabel = (action: string): string => ACTION_LABEL.get(action) ?? action;

const CATEGORY_LABEL = new Map<string, string>(Object.entries(AUDIT_CATEGORY_LABEL));

export const auditCategoryLabel = (category: string): string =>
  CATEGORY_LABEL.get(category) ?? category;
