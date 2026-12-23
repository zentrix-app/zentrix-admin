import type { ZTone } from '@/components/zentrix/primitives';
import { BillingCycle, SubscriptionStatus, UsageMetric } from './api/types';

export const USAGE_METRIC_LABEL: Record<UsageMetric, string> = {
  [UsageMetric.MEMBERS]: 'Thành viên',
  [UsageMetric.TRADES]: 'Lệnh / tháng',
  [UsageMetric.PAYOUTS]: 'Lệnh rút / tháng',
  [UsageMetric.OPERATORS]: 'Người vận hành (hiện tại)'
};

export const BILLING_CYCLE_LABEL: Record<BillingCycle, string> = {
  [BillingCycle.MONTHLY]: 'Hằng tháng',
  [BillingCycle.YEARLY]: 'Hằng năm'
};

export const SUBSCRIPTION_STATUS_META: Record<SubscriptionStatus, { label: string; tone: ZTone }> =
  {
    [SubscriptionStatus.TRIALING]: { label: 'Dùng thử', tone: 'info' },
    [SubscriptionStatus.ACTIVE]: { label: 'Đang hoạt động', tone: 'up' },
    [SubscriptionStatus.PAST_DUE]: { label: 'Quá hạn thanh toán', tone: 'down' },
    [SubscriptionStatus.CANCELED]: { label: 'Đã huỷ', tone: 'neu' }
  };

// Usage ratio thresholds for warn/critical states
export const USAGE_WARN_RATIO = 0.8;
export const USAGE_CRITICAL_RATIO = 1;
