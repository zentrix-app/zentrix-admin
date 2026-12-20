import type { ZTone } from '@/components/zentrix/primitives';
import { ApiKeyStatus, ApiScope, WebhookEvent, WebhookStatus } from './api/types';

export const API_KEY_PREFIX = 'zx_live_';
export const SIGNING_SECRET_PREFIX = 'whsec_';
// Random bytes in a generated sample secret (hex encoded)
export const SAMPLE_SECRET_BYTES = 24;
// Characters after the prefix kept visible in tables
export const VISIBLE_KEY_CHARS = 4;
export const MASK = '••••••••';

export const SAMPLE_NOTE = 'Bản mẫu, chưa nối API.';
export const MIN_KEY_NAME = 3;

export const API_SCOPE_META: Record<ApiScope, { label: string; hint: string }> = {
  [ApiScope.TRADES_READ]: { label: 'Đọc lệnh', hint: 'Lệnh giao dịch và volume' },
  [ApiScope.MEMBERS_READ]: { label: 'Đọc thành viên', hint: 'Danh sách và cây giới thiệu' },
  [ApiScope.COMMISSIONS_READ]: { label: 'Đọc hoa hồng', hint: 'Hoa hồng đã chốt theo kỳ' },
  [ApiScope.PAYOUTS_WRITE]: { label: 'Tạo lệnh rút', hint: 'Gửi yêu cầu chi trả ra ví' },
  [ApiScope.WEBHOOKS_MANAGE]: { label: 'Quản lý webhook', hint: 'Tạo, sửa endpoint' }
};

export const WEBHOOK_EVENT_HINT: Record<WebhookEvent, string> = {
  [WebhookEvent.TRADE_CREATED]: 'Có lệnh mới từ sàn',
  [WebhookEvent.COMMISSION_SETTLED]: 'Hoa hồng kỳ được chốt',
  [WebhookEvent.WITHDRAWAL_CONFIRMED]: 'Lệnh rút đã lên chuỗi',
  [WebhookEvent.MEMBER_LINKED]: 'Thành viên gắn vào cây',
  [WebhookEvent.STATEMENT_PROCESSED]: 'Sao kê ngày đã xử lý'
};

export const API_KEY_STATUS_META: Record<ApiKeyStatus, { label: string; tone: ZTone }> = {
  [ApiKeyStatus.ACTIVE]: { label: 'Đang dùng', tone: 'up' },
  [ApiKeyStatus.REVOKED]: { label: 'Đã thu hồi', tone: 'neu' }
};

export const WEBHOOK_STATUS_META: Record<WebhookStatus, { label: string; tone: ZTone }> = {
  [WebhookStatus.ACTIVE]: { label: 'Hoạt động', tone: 'up' },
  [WebhookStatus.FAILING]: { label: 'Đang lỗi', tone: 'down' },
  [WebhookStatus.DISABLED]: { label: 'Tắt', tone: 'neu' }
};

// Success rate below this is flagged on the endpoint row
export const WEBHOOK_RATE_WARN = 0.95;
export const HTTP_OK_MIN = 200;
export const HTTP_OK_MAX = 299;
