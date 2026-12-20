'use client';

import { ZHealth, ZTenantMark } from '@/components/zentrix/primitives';
import type { PlanFeature } from '@/features/subscriptions/api/types';
import { HealthLevel, type TenantDto } from '@/features/tenants/api/types';
import { FlagOverride, FlagType, type FeatureFlagDto } from '../api/types';
import { DEFAULT_LABEL, PLAN_DEFAULT_LABEL } from '../constants';
import { flagDefault, flagEffective, overrideOf } from '../utils';
import { OverrideControl } from './override-control';

interface FlagTenantOverridesProps {
  flag: FeatureFlagDto;
  tenants: TenantDto[];
  // Tenant code -> features of its current plan
  planFeatures: Record<string, PlanFeature[]>;
  onChange: (tenantCode: string, value: FlagOverride) => void;
}

export function FlagTenantOverrides({
  flag,
  tenants,
  planFeatures,
  onChange
}: FlagTenantOverridesProps) {
  const isPlan = flag.type === FlagType.PLAN;
  return (
    <ul className='border-z-line divide-z-line-soft m-0 list-none divide-y rounded-xl border p-0'>
      {tenants.map((t) => {
        const included = !!flag.planFeature && !!planFeatures[t.code]?.includes(flag.planFeature);
        const base = flagDefault(flag, t.code, included);
        const override = overrideOf(flag, t.code);
        const on = flagEffective(override, base);
        return (
          <li key={t.code} className='flex flex-wrap items-center gap-3 px-3 py-2.5'>
            <ZTenantMark initial={t.initial} tone={t.markTone} />
            <div className='min-w-0 flex-1'>
              <div className='truncate text-[13px] font-semibold'>{t.name}</div>
              <div className='text-z-muted text-[12px]'>
                Mặc định: {base ? 'bật' : 'tắt'}
                {isPlan && (included ? ' · có trong gói' : ' · ngoài gói')}
                {' → '}
                <ZHealth level={on ? HealthLevel.OK : HealthLevel.NONE} className='text-[12px]'>
                  {on ? 'Bật' : 'Tắt'}
                </ZHealth>
              </div>
            </div>
            <OverrideControl
              value={override}
              onChange={(v) => onChange(t.code, v)}
              ariaLabel={`Ghi đè cho ${t.name}`}
              defaultLabel={isPlan ? PLAN_DEFAULT_LABEL : DEFAULT_LABEL}
            />
          </li>
        );
      })}
    </ul>
  );
}
