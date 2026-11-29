import { HealthLevel } from '@/features/tenants/api/types';
import { USAGE_CRITICAL_RATIO, USAGE_WARN_RATIO } from './constants';

// Share of the limit used; 0 when the plan is unlimited
export function usageRatio(value: number, limit: number | null): number {
  return limit ? value / limit : 0;
}

export function usageLevel(value: number, limit: number | null): HealthLevel {
  const ratio = usageRatio(value, limit);
  if (ratio >= USAGE_CRITICAL_RATIO) return HealthLevel.DOWN;
  if (ratio >= USAGE_WARN_RATIO) return HealthLevel.WARN;
  return HealthLevel.OK;
}
