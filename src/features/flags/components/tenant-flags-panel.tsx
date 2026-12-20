'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZNote } from '@/components/zentrix/primitives';
import type { PlanDto } from '@/features/subscriptions/api/types';
import { useFeatureFlags } from '../api/queries';
import { FlagOverride, FlagType, type FeatureFlagDto } from '../api/types';
import { DEFAULT_LABEL, FLAGS_SAMPLE_NOTE, PLAN_DEFAULT_LABEL } from '../constants';
import { flagDefault, overrideOf } from '../utils';
import { TenantFlagTable, type TenantFlagRow } from './tenant-flag-table';

interface PanelProps {
  tenantCode: string;
  plan: PlanDto | null;
}

function defaultLabel(flag: FeatureFlagDto, value: boolean, planName: string): string {
  if (flag.type === FlagType.PLAN) {
    if (!flag.enabled) return 'Tắt toàn hệ thống';
    return value ? `Có trong ${planName}` : `Không có trong ${planName}`;
  }
  return value ? 'Bật' : 'Tắt';
}

function FlagTables({ tenantCode, plan, flags }: PanelProps & { flags: FeatureFlagDto[] }) {
  const [overrides, setOverrides] = React.useState<Record<string, FlagOverride>>(() =>
    Object.fromEntries(flags.map((f) => [f.key, overrideOf(f, tenantCode)]))
  );
  const features = new Set(plan?.features ?? []);
  const planName = plan?.name ?? 'gói';

  const rows: TenantFlagRow[] = flags.map((flag) => {
    const value = flagDefault(
      flag,
      tenantCode,
      !!flag.planFeature && features.has(flag.planFeature)
    );
    return {
      flag,
      defaultValue: value,
      defaultLabel: defaultLabel(flag, value, planName),
      override: overrides[flag.key] ?? FlagOverride.DEFAULT
    };
  });

  const setOverride = (key: string, value: FlagOverride) => {
    setOverrides((prev) => ({ ...prev, [key]: value }));
    toast.info('Bản mẫu: ghi đè chỉ đổi trên giao diện, chưa lưu');
  };

  return (
    <>
      <TenantFlagTable
        title='Tính năng theo gói'
        subtitle={`Mặc định lấy từ gói ${planName}; ghi đè để mở thử hoặc khoá riêng cho sàn`}
        rows={rows.filter((r) => r.flag.type === FlagType.PLAN)}
        overrideDefaultLabel={PLAN_DEFAULT_LABEL}
        onOverride={setOverride}
      />
      <TenantFlagTable
        title='Cờ phát hành & vận hành'
        subtitle='Mặc định theo trạng thái toàn hệ thống và % phát hành'
        rows={rows.filter((r) => r.flag.type !== FlagType.PLAN)}
        overrideDefaultLabel={DEFAULT_LABEL}
        onOverride={setOverride}
      />
    </>
  );
}

export function TenantFlagsPanel({
  tenantCode,
  plan,
  loading
}: PanelProps & { loading?: React.ReactNode }) {
  const { data, isLoading } = useFeatureFlags();
  if (isLoading) return <>{loading}</>;
  return (
    <div className='flex flex-col gap-5'>
      <ZNote>
        <Icons.zInfo size={15} className='text-z-muted mt-px shrink-0' aria-hidden='true' />
        {FLAGS_SAMPLE_NOTE}
      </ZNote>
      <FlagTables tenantCode={tenantCode} plan={plan} flags={data ?? []} />
    </div>
  );
}
