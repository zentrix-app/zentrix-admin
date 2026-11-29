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

// Metered dimensions a plan can cap
export enum UsageMetric {
  MEMBERS = 'MEMBERS',
  TRADES = 'TRADES',
  API_CALLS = 'API_CALLS',
  PAYOUTS = 'PAYOUTS',
  OPERATORS = 'OPERATORS'
}

// Capabilities a plan unlocks; feature flags can override per tenant
export enum PlanFeature {
  CUSTOM_DOMAIN = 'CUSTOM_DOMAIN',
  SSO_SAML = 'SSO_SAML',
  WEBHOOKS = 'WEBHOOKS',
  API_ACCESS = 'API_ACCESS',
  MULTI_WALLET = 'MULTI_WALLET',
  WHITE_LABEL = 'WHITE_LABEL',
  PRIORITY_SUPPORT = 'PRIORITY_SUPPORT',
  AUDIT_EXPORT = 'AUDIT_EXPORT'
}

export interface PlanDto {
  id: string;
  tier: PlanTier;
  name: string;
  description: string;
  monthlyPriceUsd: number;
  // Revenue share on processed commission, in percent
  revenueSharePct: number;
  // null means unlimited
  limits: Record<UsageMetric, number | null>;
  features: PlanFeature[];
  isPublic: boolean;
}

export interface SubscriptionDto {
  tenantCode: string;
  planId: string;
  status: SubscriptionStatus;
  cycle: BillingCycle;
  startedAt: string;
  currentPeriodEnd: string;
  trialEndsAt?: string;
  // Negotiated monthly price when it differs from the plan list price
  customPriceUsd?: number;
  seats: number;
}

export interface UsageDto {
  tenantCode: string;
  periodStart: string;
  periodEnd: string;
  values: Record<UsageMetric, number>;
}
