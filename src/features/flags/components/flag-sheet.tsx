'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { ZNote, ZPill, zText } from '@/components/zentrix/primitives';
import { ZSwitch } from '@/components/zentrix/z-switch';
import type { PlanDto, PlanFeature } from '@/features/subscriptions/api/types';
import { PLAN_FEATURE_LABEL } from '@/features/subscriptions/constants';
import type { TenantDto } from '@/features/tenants/api/types';
import { useRetained } from '@/features/usage/hooks/use-retained';
import { cn } from '@/lib/utils';
import { FlagOverride, FlagType, type FeatureFlagDto } from '../api/types';
import { FLAG_TYPE_META, FLAGS_SAMPLE_NOTE, ROLLOUT_MAX } from '../constants';
import type { FlagPatch } from '../hooks/use-flag-store';
import { withOverride } from '../utils';
import { FlagTenantOverrides } from './flag-tenant-overrides';
import { RolloutControl } from './rollout-control';

const SECTION_TITLE = 'mb-2 text-[13px] font-semibold';

interface FlagSheetProps {
  flag: FeatureFlagDto | null;
  tenants: TenantDto[];
  plans: PlanDto[];
  planFeatures: Record<string, PlanFeature[]>;
  onClose: () => void;
  onUpdate: (key: string, patch: FlagPatch) => void;
}

function PlanCoverage({ feature, plans }: { feature: PlanFeature; plans: PlanDto[] }) {
  return (
    <section>
      <h3 className={SECTION_TITLE}>Gói có {PLAN_FEATURE_LABEL[feature]}</h3>
      <div className='flex flex-wrap gap-1.5'>
        {plans.map((p) => {
          const has = p.features.includes(feature);
          return (
            <ZPill key={p.id} tone={has ? 'up' : 'neu'}>
              {has ? <Icons.zCheck size={12} aria-hidden='true' /> : null}
              {p.name}
              <span className='sr-only'>{has ? ': có' : ': không'}</span>
            </ZPill>
          );
        })}
      </div>
    </section>
  );
}

export function FlagSheet({
  flag: current,
  tenants,
  plans,
  planFeatures,
  onClose,
  onUpdate
}: FlagSheetProps) {
  const flag = useRetained(current);
  const setOverride = (tenantCode: string, value: FlagOverride) =>
    flag && onUpdate(flag.key, { overrides: withOverride(flag.overrides, tenantCode, value) });

  return (
    <Sheet open={!!current} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className='bg-z-surface border-z-line text-z-fg w-full gap-5 overflow-y-auto sm:max-w-lg'>
        {flag && (
          <>
            <SheetHeader className='gap-1 pt-0 pr-8'>
              <div className='flex items-center gap-2'>
                <ZPill tone={FLAG_TYPE_META[flag.type].tone}>
                  {FLAG_TYPE_META[flag.type].label}
                </ZPill>
              </div>
              <SheetTitle className={cn(zText.mono, 'text-z-fg text-[15px] font-semibold')}>
                {flag.key}
              </SheetTitle>
              <SheetDescription className='text-z-muted text-[13px]'>
                {flag.name} · {flag.description}
              </SheetDescription>
            </SheetHeader>

            <section className='border-z-line flex items-start justify-between gap-4 rounded-xl border px-3.5 py-3'>
              <div>
                <label htmlFor='flag-global' className='text-[13px] font-semibold'>
                  {flag.type === FlagType.PLAN ? 'Công tắc tổng' : 'Bật toàn hệ thống'}
                </label>
                <p className='text-z-muted m-0 text-[12px]'>{FLAG_TYPE_META[flag.type].hint}</p>
              </div>
              <ZSwitch
                id='flag-global'
                checked={flag.enabled}
                onCheckedChange={(enabled) => onUpdate(flag.key, { enabled })}
              />
            </section>

            {flag.type === FlagType.RELEASE && (
              <section>
                <h3 className={SECTION_TITLE}>Tỷ lệ phát hành</h3>
                <RolloutControl
                  value={flag.rolloutPct ?? ROLLOUT_MAX}
                  disabled={!flag.enabled}
                  onChange={(rolloutPct) => onUpdate(flag.key, { rolloutPct })}
                />
                <p className='text-z-muted mt-1.5 mb-0 text-[12px]'>
                  Mỗi sàn giữ cố định vị trí trong nhóm phát hành khi tăng %.
                </p>
              </section>
            )}

            {flag.planFeature && <PlanCoverage feature={flag.planFeature} plans={plans} />}

            <section>
              <h3 className={SECTION_TITLE}>Ghi đè theo sàn</h3>
              <FlagTenantOverrides
                flag={flag}
                tenants={tenants}
                planFeatures={planFeatures}
                onChange={setOverride}
              />
            </section>

            <ZNote>
              <Icons.zInfo size={15} className='text-z-muted mt-px shrink-0' aria-hidden='true' />
              {FLAGS_SAMPLE_NOTE}
            </ZNote>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
