import type { ZTone } from '@/components/zentrix/primitives';
import { PlanFeature, SubscriptionStatus, UsageMetric } from './api/types';

export const USAGE_METRIC_LABEL: Record<UsageMetric, string> = {
  [UsageMetric.MEMBERS]: 'Thành viên',
  [UsageMetric.TRADES]: 'Lệnh / tháng',
  [UsageMetric.API_CALLS]: 'API call / tháng',
  [UsageMetric.PAYOUTS]: 'Lệnh rút / tháng',
  [UsageMetric.OPERATORS]: 'Người vận hành'
};

export const PLAN_FEATURE_LABEL: Record<PlanFeature, string> = {
  [PlanFeature.CUSTOM_DOMAIN]: 'Tên miền riêng',
  [PlanFeature.SSO_SAML]: 'SSO SAML',
  [PlanFeature.WEBHOOKS]: 'Webhook',
  [PlanFeature.API_ACCESS]: 'API truy cập',
  [PlanFeature.MULTI_WALLET]: 'Nhiều ví nóng',
  [PlanFeature.WHITE_LABEL]: 'White-label',
  [PlanFeature.PRIORITY_SUPPORT]: 'Hỗ trợ ưu tiên',
  [PlanFeature.AUDIT_EXPORT]: 'Xuất nhật ký'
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
