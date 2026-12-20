import type { ZTone } from '@/components/zentrix/primitives';
import {
  PlanTier,
  SubscriptionStatus,
  type PlanDto,
  type SubscriptionDto
} from '@/features/subscriptions/api/types';

export interface TenantPlanInfo {
  plan: PlanDto;
  subscription: SubscriptionDto;
}

export const PLAN_TIER_TONE: Record<PlanTier, ZTone> = {
  [PlanTier.STARTER]: 'neu',
  [PlanTier.GROWTH]: 'pri',
  [PlanTier.ENTERPRISE]: 'info'
};

// Short status suffix for the compact plan pill; active needs none
export const PLAN_PILL_SUFFIX: Partial<Record<SubscriptionStatus, { label: string; tone: ZTone }>> =
  {
    [SubscriptionStatus.TRIALING]: { label: 'dùng thử', tone: 'info' },
    [SubscriptionStatus.PAST_DUE]: { label: 'quá hạn', tone: 'down' },
    [SubscriptionStatus.CANCELED]: { label: 'đã huỷ', tone: 'neu' }
  };

export function resolveTenantPlan(
  plans: PlanDto[],
  subscription: SubscriptionDto | null
): TenantPlanInfo | null {
  const plan = subscription && plans.find((p) => p.id === subscription.planId);
  return plan && subscription ? { plan, subscription } : null;
}

// Tenant code -> plan info, for list tables
export function tenantPlanMap(
  plans: PlanDto[],
  subscriptions: SubscriptionDto[]
): Record<string, TenantPlanInfo> {
  const byId = new Map(plans.map((p) => [p.id, p]));
  const map: Record<string, TenantPlanInfo> = {};
  for (const subscription of subscriptions) {
    const plan = byId.get(subscription.planId);
    if (plan) map[subscription.tenantCode] = { plan, subscription };
  }
  return map;
}
