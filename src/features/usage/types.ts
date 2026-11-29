import type { PlanDto, SubscriptionDto, UsageMetric } from '@/features/subscriptions/api/types';
import type { HealthLevel, TenantDto } from '@/features/tenants/api/types';

export enum UsageFilter {
  ALL = 'ALL',
  NEAR = 'NEAR',
  OVER = 'OVER'
}

export enum UsageKpi {
  NEAR = 'NEAR',
  OVER = 'OVER',
  API = 'API',
  TRADES = 'TRADES'
}

export interface MetricUsage {
  metric: UsageMetric;
  value: number;
  // null means unlimited
  limit: number | null;
  ratio: number;
  level: HealthLevel;
}

export interface TenantUsageRow {
  code: string;
  tenant?: TenantDto;
  plan?: PlanDto;
  subscription?: SubscriptionDto;
  periodStart: string;
  periodEnd: string;
  metrics: MetricUsage[];
  // Worst level across metrics
  level: HealthLevel;
}

export interface UsageSummary {
  nearCount: number;
  overCount: number;
  apiCalls: number;
  trades: number;
}
