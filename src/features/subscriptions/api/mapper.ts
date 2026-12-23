import { num } from '@/lib/identity';
import type {
  PlanLimitsRaw,
  PlanRaw,
  SubscriptionRaw,
  UsageRaw
} from '@/lib/services/platform.types';
import {
  BillingCycle,
  PlanFeature,
  PlanTier,
  SubscriptionStatus,
  UsageMetric,
  type PlanDto,
  type PlanLimits,
  type SubscriptionDto,
  type UsageDto
} from './types';

const lookup = <T extends string>(values: Record<string, T>) =>
  new Map<string, T>(Object.values(values).map((v) => [v, v]));

const TIERS = lookup(PlanTier);
const CYCLES = lookup(BillingCycle);
const STATUSES = lookup(SubscriptionStatus);
const FEATURES = lookup(PlanFeature);

const tierOf = (tier: string): PlanTier => TIERS.get(tier) ?? PlanTier.STARTER;

export const toLimits = (raw: Partial<PlanLimitsRaw> | null): PlanLimits => ({
  [UsageMetric.MEMBERS]: raw?.members ?? null,
  [UsageMetric.TRADES]: raw?.trades ?? null,
  [UsageMetric.PAYOUTS]: raw?.payouts ?? null,
  [UsageMetric.OPERATORS]: raw?.operators ?? null
});

export const fromLimits = (limits: PlanLimits): PlanLimitsRaw => ({
  members: limits[UsageMetric.MEMBERS],
  trades: limits[UsageMetric.TRADES],
  payouts: limits[UsageMetric.PAYOUTS],
  operators: limits[UsageMetric.OPERATORS]
});

export const toPlan = (raw: PlanRaw): PlanDto => ({
  id: raw.id,
  tier: tierOf(raw.tier),
  name: raw.name,
  description: raw.description,
  monthlyPriceUsd: num(raw.monthly_price_usd),
  revenueSharePct: num(raw.revenue_share_pct),
  limits: toLimits(raw.limits),
  features: (raw.features ?? []).flatMap((f) => FEATURES.get(f) ?? []),
  tenantCount: raw.tenant_count
});

export const toSubscription = (raw: SubscriptionRaw): SubscriptionDto => ({
  id: raw.id,
  tenantId: raw.tenant_id,
  tenantCode: raw.tenant_code,
  planId: raw.plan_id,
  planName: raw.plan_name,
  planTier: tierOf(raw.plan_tier),
  // An unknown status must not count as paying
  status: STATUSES.get(raw.status) ?? SubscriptionStatus.CANCELED,
  cycle: CYCLES.get(raw.cycle) ?? BillingCycle.MONTHLY,
  monthlyPriceUsd: num(raw.monthly_price_usd),
  customPriceUsd: raw.custom_price_usd === null ? undefined : num(raw.custom_price_usd),
  revenueSharePct: num(raw.revenue_share_pct),
  startedAt: raw.started_at,
  currentPeriodEnd: raw.current_period_end,
  trialEndsAt: raw.trial_ends_at ?? undefined
});

export const toUsage = (raw: UsageRaw): UsageDto => ({
  tenantId: raw.tenant_id,
  tenantCode: raw.tenant_code,
  month: raw.month,
  periodStart: raw.period_start,
  periodEnd: raw.period_end,
  planId: raw.plan_id ?? undefined,
  values: {
    [UsageMetric.MEMBERS]: raw.members,
    [UsageMetric.TRADES]: raw.trades,
    [UsageMetric.PAYOUTS]: raw.payouts,
    [UsageMetric.OPERATORS]: raw.operators
  },
  limits: raw.plan_id ? toLimits(raw.limits) : undefined
});
