import { PlanDto, PlanTier, UsageMetric } from '@/features/subscriptions/api/types';
import { DRAFT_PLAN_ID_PREFIX } from '../constants';
import type { PlanFormValues } from '../schema';
import type { SavePlanInput } from './types';

const EMPTY_LIMITS: Record<UsageMetric, number | null> = {
  [UsageMetric.MEMBERS]: null,
  [UsageMetric.TRADES]: null,
  [UsageMetric.API_CALLS]: null,
  [UsageMetric.PAYOUTS]: null,
  [UsageMetric.OPERATORS]: null
};

const EMPTY_FORM: PlanFormValues = {
  name: '',
  description: '',
  tier: PlanTier.STARTER,
  monthlyPriceUsd: 0,
  revenueSharePct: 0,
  limits: EMPTY_LIMITS,
  features: []
};

export function planToFormValues(plan: PlanDto | null): PlanFormValues {
  if (!plan) return { ...EMPTY_FORM, limits: { ...EMPTY_LIMITS } };
  const { name, description, tier, monthlyPriceUsd, revenueSharePct, limits, features } = plan;
  return {
    name,
    description,
    tier,
    monthlyPriceUsd,
    revenueSharePct,
    limits: { ...limits },
    features: [...features]
  };
}

// No billing API yet: returns the next catalog for the client cache only
export const planService = {
  async save(current: PlanDto[], { values, id }: SavePlanInput): Promise<PlanDto[]> {
    if (id) return current.map((p) => (p.id === id ? { ...p, ...values } : p));
    const draft: PlanDto = {
      ...values,
      id: `${DRAFT_PLAN_ID_PREFIX}${Date.now()}`,
      isPublic: false
    };
    return [...current, draft];
  }
};
