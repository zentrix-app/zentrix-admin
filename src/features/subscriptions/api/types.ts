export enum PlanTier {
  STARTER = 'STARTER',
  GROWTH = 'GROWTH',
  ENTERPRISE = 'ENTERPRISE'
}

export enum BillingCycle {
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY'
}

export enum SubscriptionStatus {
  TRIALING = 'TRIALING',
  ACTIVE = 'ACTIVE',
  PAST_DUE = 'PAST_DUE',
  CANCELED = 'CANCELED'
}

// The four figures the backend can count and a plan can cap
export enum UsageMetric {
  MEMBERS = 'MEMBERS',
  TRADES = 'TRADES',
  PAYOUTS = 'PAYOUTS',
  OPERATORS = 'OPERATORS'
}

// Nothing enforces plan features yet, so no screen offers them; the unused developers panel reads two
export enum PlanFeature {
  WEBHOOKS = 'WEBHOOKS',
  API_ACCESS = 'API_ACCESS'
}

// null means unlimited
export type PlanLimits = Record<UsageMetric, number | null>;

export interface PlanDto {
  id: string;
  tier: PlanTier;
  name: string;
  description: string;
  monthlyPriceUsd: number;
  // Revenue share on processed commission, in percent
  revenueSharePct: number;
  limits: PlanLimits;
  features: PlanFeature[];
  tenantCount: number;
}

export interface SubscriptionDto {
  id: string;
  tenantId: string;
  tenantCode: string;
  planId: string;
  // Kept on the row: a canceled subscription can point at an archived plan
  planName: string;
  planTier: PlanTier;
  status: SubscriptionStatus;
  cycle: BillingCycle;
  // Monthly price in force
  monthlyPriceUsd: number;
  // Negotiated monthly price when it differs from the plan list price
  customPriceUsd?: number;
  revenueSharePct: number;
  startedAt: string;
  // Exclusive
  currentPeriodEnd: string;
  trialEndsAt?: string;
}

export interface UsageDto {
  tenantId: string;
  tenantCode: string;
  month: string;
  periodStart: string;
  // Exclusive
  periodEnd: string;
  planId?: string;
  values: Record<UsageMetric, number>;
  // Absent when the tenant had no plan that month
  limits?: PlanLimits;
}
