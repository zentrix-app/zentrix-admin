import { MOCK_PLANS, MOCK_SUBSCRIPTIONS, MOCK_USAGE } from './mock';
import { PlanDto, SubscriptionDto, UsageDto } from './types';

// No billing/subscription API in the backend yet; resolves sample data
export const subscriptionService = {
  async plans(): Promise<PlanDto[]> {
    return MOCK_PLANS;
  },

  async subscriptions(): Promise<SubscriptionDto[]> {
    return MOCK_SUBSCRIPTIONS;
  },

  async subscription(tenantCode: string): Promise<SubscriptionDto | null> {
    return MOCK_SUBSCRIPTIONS.find((s) => s.tenantCode === tenantCode) ?? null;
  },

  async usage(): Promise<UsageDto[]> {
    return MOCK_USAGE;
  },

  async tenantUsage(tenantCode: string): Promise<UsageDto | null> {
    return MOCK_USAGE.find((u) => u.tenantCode === tenantCode) ?? null;
  }
};
