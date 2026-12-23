import { fromLimits, toLimits } from '@/features/subscriptions/api/mapper';
import { PlanTier, type PlanDto } from '@/features/subscriptions/api/types';
import { platformApi } from '@/lib/services/platform.service';
import type { PlanBody } from '@/lib/services/platform.types';
import type { PlanFormValues } from '../schema';
import type { SavePlanInput } from './types';

export function planToFormValues(plan: PlanDto | null): PlanFormValues {
  return {
    name: plan?.name ?? '',
    description: plan?.description ?? '',
    tier: plan?.tier ?? PlanTier.STARTER,
    monthlyPriceUsd: plan?.monthlyPriceUsd ?? 0,
    revenueSharePct: plan?.revenueSharePct ?? 0,
    limits: plan ? { ...plan.limits } : toLimits(null)
  };
}

export const toPlanBody = (values: PlanFormValues): PlanBody => ({
  tier: values.tier,
  name: values.name.trim(),
  description: values.description.trim(),
  monthly_price_usd: String(values.monthlyPriceUsd),
  revenue_share_pct: String(values.revenueSharePct),
  limits: fromLimits(values.limits)
});

// Only edited fields; limits travel as one block because the backend replaces them together
export function changedPlan(plan: PlanDto, values: PlanFormValues): Partial<PlanBody> {
  const before = toPlanBody(planToFormValues(plan));
  const entries = Object.entries(toPlanBody(values)).filter(
    ([key, value]) => JSON.stringify(value) !== JSON.stringify(before[key as keyof PlanBody])
  );
  return Object.fromEntries(entries);
}

export const planService = {
  async save({ values, plan }: SavePlanInput): Promise<void> {
    if (!plan) {
      await platformApi.createPlan(toPlanBody(values));
      return;
    }
    const body = changedPlan(plan, values);
    if (Object.keys(body).length) await platformApi.updatePlan(plan.id, body);
  },

  archive: (id: string) => platformApi.archivePlan(id)
};
