// Sample SaaS catalog and subscriptions; no billing backend exists yet
import {
  BillingCycle,
  PlanDto,
  PlanFeature,
  PlanTier,
  SubscriptionDto,
  SubscriptionStatus,
  UsageDto,
  UsageMetric
} from './types';

export const MOCK_PLANS: PlanDto[] = [
  {
    id: 'plan_starter',
    tier: PlanTier.STARTER,
    name: 'Starter',
    description: 'Sàn mới, một ví nóng, hỗ trợ qua email',
    monthlyPriceUsd: 490,
    revenueSharePct: 3,
    limits: {
      [UsageMetric.MEMBERS]: 100,
      [UsageMetric.TRADES]: 20000,
      [UsageMetric.API_CALLS]: 100000,
      [UsageMetric.PAYOUTS]: 300,
      [UsageMetric.OPERATORS]: 2
    },
    features: [PlanFeature.API_ACCESS],
    isPublic: true
  },
  {
    id: 'plan_growth',
    tier: PlanTier.GROWTH,
    name: 'Growth',
    description: 'Webhook, tên miền riêng, nhiều ví nóng',
    monthlyPriceUsd: 1490,
    revenueSharePct: 2,
    limits: {
      [UsageMetric.MEMBERS]: 500,
      [UsageMetric.TRADES]: 150000,
      [UsageMetric.API_CALLS]: 1000000,
      [UsageMetric.PAYOUTS]: 2000,
      [UsageMetric.OPERATORS]: 10
    },
    features: [
      PlanFeature.API_ACCESS,
      PlanFeature.WEBHOOKS,
      PlanFeature.CUSTOM_DOMAIN,
      PlanFeature.MULTI_WALLET,
      PlanFeature.AUDIT_EXPORT
    ],
    isPublic: true
  },
  {
    id: 'plan_enterprise',
    tier: PlanTier.ENTERPRISE,
    name: 'Enterprise',
    description: 'SAML, white-label, SLA và hỗ trợ ưu tiên',
    monthlyPriceUsd: 4900,
    revenueSharePct: 1.5,
    limits: {
      [UsageMetric.MEMBERS]: null,
      [UsageMetric.TRADES]: null,
      [UsageMetric.API_CALLS]: 10000000,
      [UsageMetric.PAYOUTS]: null,
      [UsageMetric.OPERATORS]: null
    },
    features: Object.values(PlanFeature),
    isPublic: true
  }
];

export const MOCK_SUBSCRIPTIONS: SubscriptionDto[] = [
  {
    tenantCode: 'exness',
    planId: 'plan_growth',
    status: SubscriptionStatus.ACTIVE,
    cycle: BillingCycle.YEARLY,
    startedAt: '2026-10-02',
    currentPeriodEnd: '2027-10-02',
    customPriceUsd: 1290,
    seats: 6
  },
  {
    tenantCode: 'sanb',
    planId: 'plan_starter',
    status: SubscriptionStatus.PAST_DUE,
    cycle: BillingCycle.MONTHLY,
    startedAt: '2026-10-20',
    currentPeriodEnd: '2026-12-20',
    seats: 2
  },
  {
    tenantCode: 'sanc',
    planId: 'plan_growth',
    status: SubscriptionStatus.TRIALING,
    cycle: BillingCycle.MONTHLY,
    startedAt: '2026-11-06',
    currentPeriodEnd: '2026-12-06',
    trialEndsAt: '2026-12-06',
    seats: 1
  }
];

export const MOCK_USAGE: UsageDto[] = [
  {
    tenantCode: 'exness',
    periodStart: '2026-11-01',
    periodEnd: '2026-11-30',
    values: {
      [UsageMetric.MEMBERS]: 198,
      [UsageMetric.TRADES]: 131200,
      [UsageMetric.API_CALLS]: 742300,
      [UsageMetric.PAYOUTS]: 412,
      [UsageMetric.OPERATORS]: 6
    }
  },
  {
    tenantCode: 'sanb',
    periodStart: '2026-11-01',
    periodEnd: '2026-11-30',
    values: {
      [UsageMetric.MEMBERS]: 64,
      [UsageMetric.TRADES]: 19400,
      [UsageMetric.API_CALLS]: 61200,
      [UsageMetric.PAYOUTS]: 96,
      [UsageMetric.OPERATORS]: 2
    }
  },
  {
    tenantCode: 'sanc',
    periodStart: '2026-11-01',
    periodEnd: '2026-11-30',
    values: {
      [UsageMetric.MEMBERS]: 0,
      [UsageMetric.TRADES]: 0,
      [UsageMetric.API_CALLS]: 1840,
      [UsageMetric.PAYOUTS]: 0,
      [UsageMetric.OPERATORS]: 1
    }
  }
];
