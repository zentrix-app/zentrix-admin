import { platformApi } from '@/lib/services/platform.service';
import type { SubscriptionBody } from '@/lib/services/platform.types';
import { toPlan, toSubscription, toUsage } from './mapper';
import type { PlanDto, SubscriptionDto, UsageDto } from './types';

export const subscriptionService = {
  async plans(): Promise<PlanDto[]> {
    return ((await platformApi.plans()) ?? []).map(toPlan);
  },

  async subscriptions(): Promise<SubscriptionDto[]> {
    return ((await platformApi.subscriptions()) ?? []).map(toSubscription);
  },

  async usage(month: string): Promise<UsageDto[]> {
    return ((await platformApi.usage(month)) ?? []).map(toUsage);
  },

  save: (tenantId: string, body: SubscriptionBody) => platformApi.saveSubscription(tenantId, body),

  cancel: (tenantId: string) => platformApi.cancelSubscription(tenantId)
};
