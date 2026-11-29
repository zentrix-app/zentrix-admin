import type { ZTone } from '@/components/zentrix/primitives';
import { HealthLevel, StatementStatus, TenantStatus } from './api/types';

export const DEFAULT_F0_TENANT_ID = '00000000-0000-0000-0000-000000005101';
export const DEFAULT_F0_TENANT_USER_ID = '00000000-0000-0000-0000-000000005201';
export const DEFAULT_F0_RATE = '0.40';
export const MIN_F0_RATE = 0.01;
export const MAX_F0_RATE = 1;

export const TENANT_DOMAIN_SUFFIX = 'zentrix.io';
export const ONBOARDING_STEP_COUNT = 5;
// Sample data covers November 2026
export const COMMISSION_PERIOD_LABEL = 'T11';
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
  label: (setupStep?: number) => string;
}

export const TENANT_STATUS_META: Record<TenantStatus, TenantStatusMeta> = {
  [TenantStatus.ACTIVE]: { level: HealthLevel.OK, label: () => 'Hoạt động' },
  [TenantStatus.SETUP]: {
    level: HealthLevel.INFO,
    label: (step = 1) => `Thiết lập ${step}/${ONBOARDING_STEP_COUNT}`
  },
  [TenantStatus.PAUSED]: { level: HealthLevel.WARN, label: () => 'Tạm ngưng' }
};

interface StatementStatusMeta {
  label: string;
  tone: ZTone;
  retryable: boolean;
}

export const STATEMENT_STATUS_META: Record<StatementStatus, StatementStatusMeta> = {
  [StatementStatus.PROCESSED]: { label: 'Đã xử lý', tone: 'up', retryable: false },
  [StatementStatus.PARTIAL]: { label: 'Một phần', tone: 'warn', retryable: true },
  [StatementStatus.FAILED]: { label: 'Thất bại', tone: 'down', retryable: true },
  [StatementStatus.PENDING]: { label: 'Đang chờ', tone: 'info', retryable: false }
};

// Appended to toasts for actions that have no backend endpoint yet
export const SAMPLE_SUFFIX = 'Bản mẫu, chưa nối API.';
