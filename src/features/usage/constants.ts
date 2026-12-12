import { HealthLevel } from '@/features/tenants/api/types';
import { UsageMetric } from '@/features/subscriptions/api/types';
import { UsageFilter, UsageKpi } from './types';

export const USAGE_FILTER_LABEL: Record<UsageFilter, string> = {
  [UsageFilter.ALL]: 'Tất cả',
  [UsageFilter.NEAR]: 'Gần giới hạn',
  [UsageFilter.OVER]: 'Vượt giới hạn'
};

export const USAGE_FILTER_ORDER = Object.values(UsageFilter);

// Which worst-level each filter keeps
export const USAGE_FILTER_LEVELS: Record<UsageFilter, ReadonlySet<HealthLevel> | null> = {
  [UsageFilter.ALL]: null,
  [UsageFilter.NEAR]: new Set([HealthLevel.WARN]),
  [UsageFilter.OVER]: new Set([HealthLevel.DOWN])
};

export const USAGE_LEVEL_LABEL: Partial<Record<HealthLevel, string>> = {
  [HealthLevel.OK]: 'Trong hạn mức',
  [HealthLevel.WARN]: 'Gần giới hạn',
  [HealthLevel.DOWN]: 'Vượt giới hạn'
};

// CSS vars so bars follow the light/dark theme
export const USAGE_BAR_COLOR: Record<HealthLevel, string> = {
  [HealthLevel.OK]: 'var(--z-primary)',
  [HealthLevel.WARN]: 'var(--z-warn)',
  [HealthLevel.DOWN]: 'var(--z-down)',
  [HealthLevel.INFO]: 'var(--z-info)',
  [HealthLevel.NONE]: 'var(--z-line2)'
};

// Higher rank wins when picking a tenant's worst metric
export const LEVEL_RANK: Record<HealthLevel, number> = {
  [HealthLevel.NONE]: 0,
  [HealthLevel.INFO]: 0,
  [HealthLevel.OK]: 1,
  [HealthLevel.WARN]: 2,
  [HealthLevel.DOWN]: 3
};

export const NO_PLAN_LABEL = 'Chưa có gói';
export const UNLIMITED_SHORT = '∞';
export const SAMPLE_ACTION_NOTE = 'Chưa nối API billing, chưa có thay đổi nào được áp dụng.';
export const USAGE_CSV_FILENAME = 'zentrix-usage.csv';

// Table column each KPI tab sorts by; null sorts by worst level
export const USAGE_KPI_SORT: Record<UsageKpi, UsageMetric | null> = {
  [UsageKpi.NEAR]: null,
  [UsageKpi.OVER]: null,
  [UsageKpi.API]: UsageMetric.API_CALLS,
  [UsageKpi.TRADES]: UsageMetric.TRADES
};

// Metrics offered in the per-tenant breakdown card, with short tab labels
export const BREAKDOWN_LABEL: Partial<Record<UsageMetric, string>> = {
  [UsageMetric.API_CALLS]: 'API call',
  [UsageMetric.TRADES]: 'Lệnh',
  [UsageMetric.MEMBERS]: 'Thành viên',
  [UsageMetric.PAYOUTS]: 'Lệnh rút'
};
