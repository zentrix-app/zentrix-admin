import type { ZTone } from '@/components/zentrix/primitives';
import { PlanTier, SubscriptionStatus, UsageMetric } from '@/features/subscriptions/api/types';

export const UNLIMITED_LABEL = 'Không giới hạn';
export const PRICE_PERIOD_LABEL = '/ tháng';

export const METRIC_ORDER = Object.values(UsageMetric);
export const TIER_ORDER = Object.values(PlanTier);

export const PLAN_TIER_LABEL: Record<PlanTier, string> = {
  [PlanTier.STARTER]: 'Starter',
  [PlanTier.GROWTH]: 'Growth',
  [PlanTier.ENTERPRISE]: 'Enterprise'
};

export const PLAN_TIER_TONE: Record<PlanTier, ZTone> = {
  [PlanTier.STARTER]: 'neu',
  [PlanTier.GROWTH]: 'pri',
  [PlanTier.ENTERPRISE]: 'info'
};

// Only paying subscriptions count toward monthly revenue
export const BILLABLE_STATUSES: ReadonlySet<SubscriptionStatus> = new Set([
  SubscriptionStatus.ACTIVE,
  SubscriptionStatus.PAST_DUE
]);

export const LIMITS_NOTE = 'Hạn mức chỉ để theo dõi và cảnh báo, hệ thống không tự chặn khi vượt.';
