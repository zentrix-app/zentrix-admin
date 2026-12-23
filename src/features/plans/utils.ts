import type { SubscriptionDto } from '@/features/subscriptions/api/types';
import { formatAmount } from '@/lib/format-number';
import { BILLABLE_STATUSES, UNLIMITED_LABEL } from './constants';

export interface PlanStats {
  billableCount: number;
  // Monthly plan fees in force, revenue share not included
  feesUsd: number;
}

const EMPTY_STATS: PlanStats = { billableCount: 0, feesUsd: 0 };

export function buildPlanStats(subs: SubscriptionDto[]): Map<string, PlanStats> {
  const stats = new Map<string, PlanStats>();
  for (const sub of subs) {
    if (!BILLABLE_STATUSES.has(sub.status)) continue;
    const entry = stats.get(sub.planId) ?? EMPTY_STATS;
    stats.set(sub.planId, {
      billableCount: entry.billableCount + 1,
      feesUsd: entry.feesUsd + sub.monthlyPriceUsd
    });
  }
  return stats;
}

export function planStatsOf(stats: Map<string, PlanStats>, planId: string): PlanStats {
  return stats.get(planId) ?? EMPTY_STATS;
}

export function formatCount(value: number): string {
  return formatAmount(value, 0);
}

// Cents are always shown: 99.5 must never read as $100
export function formatUsd(value: number): string {
  return `$${formatAmount(value)}`;
}

export function formatLimit(limit: number | null): string {
  return limit === null ? UNLIMITED_LABEL : formatCount(limit);
}
