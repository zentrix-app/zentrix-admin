import type { PlanTier, UsageMetric } from '@/features/subscriptions/api/types';
import type { HealthLevel, TenantDto } from '@/features/tenants/api/types';

export enum UsageFilter {
  ALL = 'ALL',
  NEAR = 'NEAR',
  OVER = 'OVER'
}

export enum UsageKpi {
  NEAR = 'NEAR',
  OVER = 'OVER',
  MEMBERS = 'MEMBERS',
  TRADES = 'TRADES'
}

export interface MetricUsage {
  metric: UsageMetric;
  value: number;
  // null means unlimited, or no plan at all when the level is NONE
  limit: number | null;
  ratio: number;
  level: HealthLevel;
}

export interface TenantUsageRow {
  code: string;
  tenant?: TenantDto;
  // Absent when the tenant had no plan that month
  plan?: { name: string; tier: PlanTier };
  periodStart: string;
  // Exclusive
  periodEnd: string;
  metrics: MetricUsage[];
  // Worst level across metrics
  level: HealthLevel;
}

export interface UsageSummary {
  nearCount: number;
  overCount: number;
  members: number;
  trades: number;
}
