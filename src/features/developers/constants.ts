import type { ZTone } from '@/components/zentrix/primitives';
import { ApiKeyStatus, ApiScope, DeliveryStatus, WebhookEvent, WebhookStatus } from './api/types';

export const MIN_KEY_NAME = 3;
export const MAX_KEY_NAME = 80;
export const MAX_URL_LENGTH = 500;

export const API_SCOPE_HINT: Record<ApiScope, string> = {
  [ApiScope.TRADES_READ]: 'Lệnh giao dịch và khối lượng',
  [ApiScope.MEMBERS_READ]: 'Danh sách thành viên và cây giới thiệu',
  [ApiScope.COMMISSIONS_READ]: 'Hoa hồng từng lệnh',
  [ApiScope.WITHDRAWALS_READ]: 'Lệnh rút và trạng thái'
};

export const WEBHOOK_EVENT_HINT: Record<WebhookEvent, string> = {
  [WebhookEvent.TRADE_CREATED]: 'Có lệnh mới được ghi nhận',
  [WebhookEvent.COMMISSION_SETTLED]: 'Hoa hồng một kỳ đã đối soát và mở cho rút',
  [WebhookEvent.WITHDRAWAL_CONFIRMED]: 'Tiền rút đã tới ví người nhận',
  [WebhookEvent.MEMBER_LINKED]: 'Thành viên mới gắn vào cây',
  [WebhookEvent.STATEMENT_PROCESSED]: 'Sao kê ngày đã xử lý'
};

export const API_KEY_STATUS_META: Record<ApiKeyStatus, { label: string; tone: ZTone }> = {
  [ApiKeyStatus.ACTIVE]: { label: 'Đang dùng', tone: 'up' },
  [ApiKeyStatus.REVOKED]: { label: 'Đã thu hồi', tone: 'neu' }
};

export const WEBHOOK_STATUS_META: Record<WebhookStatus, { label: string; tone: ZTone }> = {
  [WebhookStatus.ACTIVE]: { label: 'Hoạt động', tone: 'up' },
  [WebhookStatus.FAILING]: { label: 'Đang lỗi', tone: 'down' },
  [WebhookStatus.DISABLED]: { label: 'Đang tắt', tone: 'neu' }
};

export const DELIVERY_STATUS_META: Record<DeliveryStatus, { label: string; tone: ZTone }> = {
  [DeliveryStatus.PENDING]: { label: 'Đang gửi', tone: 'info' },
  [DeliveryStatus.DELIVERED]: { label: 'Đã nhận', tone: 'up' },
  [DeliveryStatus.FAILED]: { label: 'Lỗi', tone: 'down' }
};

// Success rate below this is flagged on the endpoint row
export const WEBHOOK_RATE_WARN = 0.95;
