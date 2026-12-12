import type { ZTone } from '@/components/zentrix/primitives';
import {
  PlanFeature,
  PlanTier,
  SubscriptionStatus,
  UsageMetric
} from '@/features/subscriptions/api/types';

export const UNLIMITED_LABEL = 'Không giới hạn';
export const PRICE_PERIOD_LABEL = '/ tháng';

export const METRIC_ORDER = Object.values(UsageMetric);
export const FEATURE_ORDER = Object.values(PlanFeature);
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

// Only paying subscriptions count toward MRR
export const BILLABLE_STATUSES: ReadonlySet<SubscriptionStatus> = new Set([
  SubscriptionStatus.ACTIVE,
  SubscriptionStatus.PAST_DUE
]);

export const DRAFT_PLAN_ID_PREFIX = 'plan_draft_';

export const SAMPLE_NOTE =
  'Bản mẫu, chưa nối API billing. Thay đổi chỉ nằm trong bộ nhớ trình duyệt và mất khi dữ liệu tải lại.';
