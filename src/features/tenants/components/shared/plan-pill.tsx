import { ZPill } from '@/components/zentrix/primitives';
import { EMPTY_VALUE } from '../../constants';
import { PLAN_PILL_SUFFIX, PLAN_TIER_TONE, type TenantPlanInfo } from '../../utils/plan';

// Compact plan badge; status suffix only when not active
export function TenantPlanPill({ info }: { info?: TenantPlanInfo | null }) {
  if (!info) return <span className='text-z-muted text-[12px]'>{EMPTY_VALUE}</span>;
  const suffix = PLAN_PILL_SUFFIX[info.subscription.status];
  return (
    <ZPill
      tone={suffix?.tone ?? PLAN_TIER_TONE[info.plan.tier]}
      aria-label={`Gói ${info.plan.name}${suffix ? `, ${suffix.label}` : ''}`}
    >
      {info.plan.name}
      {suffix && <span className='opacity-80'>· {suffix.label}</span>}
    </ZPill>
  );
}
