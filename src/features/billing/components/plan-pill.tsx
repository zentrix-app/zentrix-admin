import { ZPill, type ZTone } from '@/components/zentrix/primitives';
import { SubscriptionStatus } from '@/features/subscriptions/api/types';
import { PLAN_TIER_TONE } from '@/features/plans/constants';
import type { TenantPlanInfo } from '@/features/tenants/utils/plan';

// Status suffix for non-active subscriptions; it also sets the pill tone
const STATUS_SUFFIX: Partial<Record<SubscriptionStatus, { label: string; tone: ZTone }>> = {
  [SubscriptionStatus.TRIALING]: { label: 'dùng thử', tone: 'info' },
  [SubscriptionStatus.PAST_DUE]: { label: 'quá hạn', tone: 'down' },
  [SubscriptionStatus.CANCELED]: { label: 'đã huỷ', tone: 'neu' }
};

// Compact plan name pill, e.g. "Growth · dùng thử"
export function PlanPill({ info }: { info: TenantPlanInfo }) {
  const suffix = STATUS_SUFFIX[info.subscription.status];
  return (
    <ZPill tone={suffix?.tone ?? PLAN_TIER_TONE[info.plan.tier]}>
      {info.plan.name}
      {suffix && ` · ${suffix.label}`}
    </ZPill>
  );
}
