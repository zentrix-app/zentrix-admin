import { ZPill, type ZTone } from '@/components/zentrix/primitives';
import { PLAN_TIER_TONE } from '@/features/plans/constants';
import { SubscriptionStatus, type SubscriptionDto } from '@/features/subscriptions/api/types';

// Status suffix for non-active subscriptions; it also sets the pill tone
const STATUS_SUFFIX: Partial<Record<SubscriptionStatus, { label: string; tone: ZTone }>> = {
  [SubscriptionStatus.TRIALING]: { label: 'dùng thử', tone: 'info' },
  [SubscriptionStatus.PAST_DUE]: { label: 'quá hạn', tone: 'down' },
  [SubscriptionStatus.CANCELED]: { label: 'đã huỷ', tone: 'neu' }
};

// Compact plan name pill, e.g. "Growth · dùng thử"
export function PlanPill({ subscription }: { subscription: SubscriptionDto }) {
  const suffix = STATUS_SUFFIX[subscription.status];
  return (
    <ZPill tone={suffix?.tone ?? PLAN_TIER_TONE[subscription.planTier]}>
      {subscription.planName}
      {suffix && ` · ${suffix.label}`}
    </ZPill>
  );
}
