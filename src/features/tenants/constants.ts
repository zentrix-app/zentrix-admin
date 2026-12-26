import type { ZTone } from '@/components/zentrix/primitives';
import { HealthLevel, StatementStatus, TenantSetupGap, TenantStatus } from './api/types';

// tenant_users.referral_code is VARCHAR(20); wallet-svc uppercases it
export const REFERRAL_CODE_RE = /^[A-Z0-9-]{3,20}$/;
export const REFERRAL_CODE_MAX = 20;

export const HOT_WALLET_FORBIDDEN = 'Không có quyền xem';
export const HOT_WALLET_FORBIDDEN_WHY =
  'Ví dùng chung cho mọi sàn, chỉ người được giao tất cả sàn xem được';

export const F0_SUPER_ADMIN_ONLY = 'Chỉ quản trị cấp cao được gán F0';
export const F0_SUPER_ADMIN_WHY =
  'F0 nhận toàn bộ hoa hồng chưa có người hưởng của sàn nên việc này cần quản trị cấp cao làm.';

export const COMMISSION_30D_LABEL = 'Hoa hồng 30 ngày';
export const EMPTY_VALUE = '—';

export const HEALTH_TONE: Record<HealthLevel, ZTone> = {
  [HealthLevel.OK]: 'up',
  [HealthLevel.WARN]: 'warn',
  [HealthLevel.DOWN]: 'down',
  [HealthLevel.INFO]: 'info',
  [HealthLevel.NONE]: 'neu'
};

interface TenantStatusMeta {
  level: HealthLevel;
  label: string;
}

export const TENANT_STATUS_META: Record<TenantStatus, TenantStatusMeta> = {
  [TenantStatus.ACTIVE]: { level: HealthLevel.OK, label: 'Hoạt động' },
  [TenantStatus.SETUP]: { level: HealthLevel.INFO, label: 'Thiếu cấu hình' },
  [TenantStatus.PAUSED]: { level: HealthLevel.WARN, label: 'Tạm ngưng' }
};

// What a SETUP tenant still misses before members can log in
export const SETUP_GAP_LABEL: Record<TenantSetupGap, string> = {
  [TenantSetupGap.SSO]: 'cấu hình SSO (issuer, client id)',
  [TenantSetupGap.F0]: 'gán tổng đại lý F0'
};

interface StatementStatusMeta {
  label: string;
  tone: ZTone;
  retryable: boolean;
}

export const STATEMENT_STATUS_META: Record<StatementStatus, StatementStatusMeta> = {
  [StatementStatus.PROCESSED]: {
    label: 'Đã xử lý',
    tone: 'up',
    retryable: false
  },
  [StatementStatus.PARTIAL]: {
    label: 'Một phần',
    tone: 'warn',
    retryable: true
  },
  [StatementStatus.FAILED]: {
    label: 'Thất bại',
    tone: 'down',
    retryable: true
  },
  [StatementStatus.PENDING]: {
    label: 'Đang chờ',
    tone: 'info',
    retryable: false
  }
};

export const secretHint = (stored: boolean): string =>
  stored ? 'Đã có. Để trống nếu không đổi.' : 'Chưa có. Lưu mã hóa, không xem lại được.';

// broker-svc caches connections, so a change is not instant
export const CONNECTION_DELAY_NOTE = 'Thay đổi có hiệu lực sau khoảng 30 giây.';
