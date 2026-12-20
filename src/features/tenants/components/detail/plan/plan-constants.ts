import { BillingCycle } from '@/features/subscriptions/api/types';
import { HealthLevel } from '../../../api/types';

export const CYCLE_LABEL: Record<BillingCycle, string> = {
  [BillingCycle.MONTHLY]: 'Hằng tháng',
  [BillingCycle.YEARLY]: 'Hằng năm'
};

export const MONTHS_PER_CYCLE: Record<BillingCycle, number> = {
  [BillingCycle.MONTHLY]: 1,
  [BillingCycle.YEARLY]: 12
};

// Token colors for usage bars by level
export const USAGE_BAR_COLOR: Partial<Record<HealthLevel, string>> = {
  [HealthLevel.WARN]: 'var(--z-warn)',
  [HealthLevel.DOWN]: 'var(--z-down)'
};

export const USAGE_LEVEL_LABEL: Partial<Record<HealthLevel, string>> = {
  [HealthLevel.WARN]: 'Sắp chạm hạn mức',
  [HealthLevel.DOWN]: 'Vượt hạn mức'
};

export const UNLIMITED_LABEL = 'Không giới hạn';

export function formatUsd(value: number): string {
  return `$${value.toLocaleString('en-US')}`;
}
