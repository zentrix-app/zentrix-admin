import { METRIC_ORDER } from '@/features/plans/constants';
import type { PlanDto, SubscriptionDto, UsageDto } from '@/features/subscriptions/api/types';
import { UsageMetric } from '@/features/subscriptions/api/types';
import { usageLevel, usageRatio } from '@/features/subscriptions/utils';
import { HealthLevel, type TenantDto } from '@/features/tenants/api/types';
import { LEVEL_RANK, USAGE_FILTER_LEVELS } from './constants';
import type { MetricUsage, TenantUsageRow, UsageFilter, UsageSummary } from './types';

const metricOf = (row: TenantUsageRow, metric: UsageMetric): MetricUsage | undefined =>
  row.metrics.find((m) => m.metric === metric);

const compactFormat = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1
});

export function formatCompact(value: number): string {
  return compactFormat.format(value);
}

// ISO yyyy-mm-dd to dd/mm/yyyy
export function formatDay(iso: string): string {
  return iso.split('-').toReversed().join('/');
}

export function formatRatio(ratio: number): string {
  return `${Math.round(ratio * 100)}%`;
}

export function worstLevel(levels: HealthLevel[]): HealthLevel {
  return levels.reduce(
    (worst, level) => (LEVEL_RANK[level] > LEVEL_RANK[worst] ? level : worst),
    HealthLevel.OK
  );
}

interface UsageSources {
  usage: UsageDto[];
  subscriptions: SubscriptionDto[];
  plans: PlanDto[];
  tenants: TenantDto[];
}

export function buildUsageRows({ usage, subscriptions, plans, tenants }: UsageSources) {
  const subByCode = new Map(subscriptions.map((s) => [s.tenantCode, s]));
  const planById = new Map(plans.map((p) => [p.id, p]));
  const tenantByCode = new Map(tenants.map((t) => [t.code, t]));

  return usage.map<TenantUsageRow>((u) => {
    const subscription = subByCode.get(u.tenantCode);
    const plan = subscription ? planById.get(subscription.planId) : undefined;
    const metrics = METRIC_ORDER.map<MetricUsage>((metric) => {
      const value = u.values[metric];
      const limit = plan?.limits[metric] ?? null;
      return {
        metric,
        value,
        limit,
        ratio: usageRatio(value, limit),
        level: usageLevel(value, limit)
      };
    });
    return {
      code: u.tenantCode,
      tenant: tenantByCode.get(u.tenantCode),
      plan,
      subscription,
      periodStart: u.periodStart,
      periodEnd: u.periodEnd,
      metrics,
      level: worstLevel(metrics.map((m) => m.level))
    };
  });
}

export function filterUsageRows(rows: TenantUsageRow[], filter: UsageFilter): TenantUsageRow[] {
  const levels = USAGE_FILTER_LEVELS[filter];
  return levels ? rows.filter((r) => levels.has(r.level)) : rows;
}

function metricTotal(rows: TenantUsageRow[], metric: UsageMetric): number {
  return rows.reduce((sum, r) => sum + (metricOf(r, metric)?.value ?? 0), 0);
}

export function summarizeUsage(rows: TenantUsageRow[]): UsageSummary {
  return {
    nearCount: rows.filter((r) => r.level === HealthLevel.WARN).length,
    overCount: rows.filter((r) => r.level === HealthLevel.DOWN).length,
    apiCalls: metricTotal(rows, UsageMetric.API_CALLS),
    trades: metricTotal(rows, UsageMetric.TRADES)
  };
}

const maxRatio = (row: TenantUsageRow): number => Math.max(0, ...row.metrics.map((m) => m.ratio));

// Highest value of a metric first, or worst level then highest ratio when metric is null
export function sortUsageRows(
  rows: TenantUsageRow[],
  metric: UsageMetric | null
): TenantUsageRow[] {
  return rows.toSorted((a, b) =>
    metric
      ? (metricOf(b, metric)?.value ?? 0) - (metricOf(a, metric)?.value ?? 0)
      : LEVEL_RANK[b.level] - LEVEL_RANK[a.level] || maxRatio(b) - maxRatio(a)
  );
}

export interface LimitAlert {
  row: TenantUsageRow;
  usage: MetricUsage;
}

// Capped metrics at or above the warn level, closest to the limit first
export function limitAlerts(rows: TenantUsageRow[]): LimitAlert[] {
  return rows
    .flatMap((row) =>
      row.metrics
        .filter((m) => m.limit !== null && LEVEL_RANK[m.level] >= LEVEL_RANK[HealthLevel.WARN])
        .map((usage) => ({ row, usage }))
    )
    .toSorted((a, b) => b.usage.ratio - a.usage.ratio);
}
