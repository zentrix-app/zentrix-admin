import { formatAmount } from '@/lib/format-number';
import type { PlanDto, SubscriptionDto } from '@/features/subscriptions/api/types';
import { BILLABLE_STATUSES, UNLIMITED_LABEL } from './constants';

export interface PlanStats {
  tenantCount: number;
  billableCount: number;
  mrrUsd: number;
}

const EMPTY_STATS: PlanStats = { tenantCount: 0, billableCount: 0, mrrUsd: 0 };

// Negotiated price wins over the list price
export function monthlyPriceUsd(sub: SubscriptionDto, plan: PlanDto): number {
  return sub.customPriceUsd ?? plan.monthlyPriceUsd;
}

export function buildPlanStats(plans: PlanDto[], subs: SubscriptionDto[]): Map<string, PlanStats> {
  const planById = new Map(plans.map((p) => [p.id, p]));
  const stats = new Map<string, PlanStats>(plans.map((p) => [p.id, { ...EMPTY_STATS }]));
  for (const sub of subs) {
    const plan = planById.get(sub.planId);
    const entry = stats.get(sub.planId);
    if (!plan || !entry) continue;
    entry.tenantCount += 1;
    if (!BILLABLE_STATUSES.has(sub.status)) continue;
    entry.billableCount += 1;
    entry.mrrUsd += monthlyPriceUsd(sub, plan);
  }
  return stats;
}

export function planStatsOf(stats: Map<string, PlanStats>, planId: string): PlanStats {
  return stats.get(planId) ?? EMPTY_STATS;
}

export function formatCount(value: number): string {
  return formatAmount(value, 0);
}

export function formatUsd(value: number): string {
  return `$${formatAmount(value, 0)}`;
}

export function formatLimit(limit: number | null): string {
  return limit === null ? UNLIMITED_LABEL : formatCount(limit);
}
