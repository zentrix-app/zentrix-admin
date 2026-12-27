import { METRIC_ORDER } from '@/features/plans/constants';
import type { PlanDto, SubscriptionDto, UsageDto } from '@/features/subscriptions/api/types';
import { PlanTier, UsageMetric } from '@/features/subscriptions/api/types';
import { usageLevel, usageRatio } from '@/features/subscriptions/utils';
import { HealthLevel, type TenantDto } from '@/features/tenants/api/types';
import { ARCHIVED_PLAN_LABEL, LEVEL_RANK, USAGE_FILTER_LEVELS } from './constants';
import type { MetricUsage, TenantUsageRow, UsageFilter } from './types';

const metricOf = (row: TenantUsageRow, metric: UsageMetric): MetricUsage | undefined =>
  row.metrics.find((m) => m.metric === metric);

const compactFormat = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1
});

export function formatCompact(value: number): string {
  return compactFormat.format(value);
}

export function formatRatio(ratio: number): string {
  return `${Math.round(ratio * 100)}%`;
}

export function worstLevel(levels: HealthLevel[]): HealthLevel {
  return levels.reduce(
    (worst, level) => (LEVEL_RANK[level] > LEVEL_RANK[worst] ? level : worst),
    HealthLevel.NONE
  );
}

interface UsageSources {
  usage: UsageDto[];
  subscriptions: SubscriptionDto[];
  plans: PlanDto[];
  tenants: TenantDto[];
}

// A plan missing from the list was archived; a canceled subscription may still carry its name
function planOf(usage: UsageDto, plans: Map<string, PlanDto>, sub?: SubscriptionDto) {
  if (!usage.planId) return undefined;
  const plan = plans.get(usage.planId);
  if (plan) return { name: plan.name, tier: plan.tier };
  if (sub?.planId === usage.planId) return { name: sub.planName, tier: sub.planTier };
  return { name: ARCHIVED_PLAN_LABEL, tier: PlanTier.STARTER };
}

export function buildUsageRows({ usage, subscriptions, plans, tenants }: UsageSources) {
  const subById = new Map(subscriptions.map((s) => [s.tenantId, s]));
  const planById = new Map(plans.map((p) => [p.id, p]));
  const tenantById = new Map(tenants.map((t) => [t.id, t]));

  return usage.map<TenantUsageRow>((u) => {
    const metrics = METRIC_ORDER.map<MetricUsage>((metric) => {
      const value = u.values[metric];
      const limit = u.limits?.[metric] ?? null;
      return {
        metric,
        value,
        limit,
        ratio: usageRatio(value, limit),
        level: u.limits ? usageLevel(value, limit) : HealthLevel.NONE
      };
    });
    return {
      code: u.tenantCode,
      tenant: tenantById.get(u.tenantId),
      plan: planOf(u, planById, subById.get(u.tenantId)),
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
