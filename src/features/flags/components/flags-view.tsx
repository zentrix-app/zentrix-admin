'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { ZCard, ZCardBody, ZNote } from '@/components/zentrix/primitives';
import { StatStrip } from '@/components/zentrix/stat-strip';
import { usePlans, useSubscriptions } from '@/features/subscriptions/api/queries';
import type { PlanDto, PlanFeature } from '@/features/subscriptions/api/types';
import { useTenants } from '@/features/tenants/api/queries';
import type { TenantDto } from '@/features/tenants/api/types';
import { tenantPlanMap } from '@/features/tenants/utils/plan';
import { useFeatureFlags } from '../api/queries';
import { FlagType, type FeatureFlagDto } from '../api/types';
import { ALL_TYPES, FLAGS_SAMPLE_NOTE, type FlagTypeFilter } from '../constants';
import { useFlagStore, type FlagPatch } from '../hooks/use-flag-store';
import { overrideCount } from '../utils';
import { FlagSheet } from './flag-sheet';
import { FlagsTable } from './flags-table';
import { FlagsToolbar } from './flags-toolbar';

interface WorkspaceProps {
  initial: FeatureFlagDto[];
  tenants: TenantDto[];
  plans: PlanDto[];
  planFeatures: Record<string, PlanFeature[]>;
}

// One shared id so rapid edits (e.g. the rollout slider) update a single toast
const SAMPLE_TOAST_ID = 'flags-sample';
const SAMPLE_TOAST = 'Bản mẫu: thay đổi cờ chỉ trên giao diện, chưa lưu';

function matches(flag: FeatureFlagDto, query: string, type: FlagTypeFilter): boolean {
  if (type !== ALL_TYPES && flag.type !== type) return false;
  const q = query.trim().toLowerCase();
  return !q || flag.key.includes(q) || flag.name.toLowerCase().includes(q);
}

function FlagsWorkspace({ initial, tenants, plans, planFeatures }: WorkspaceProps) {
  const { flags, byKey, update } = useFlagStore(initial);
  const handleUpdate = (key: string, patch: FlagPatch) => {
    update(key, patch);
    toast.info(SAMPLE_TOAST, { id: SAMPLE_TOAST_ID });
  };
  const [search, setSearch] = React.useState('');
  const [type, setType] = React.useState<FlagTypeFilter>(ALL_TYPES);
  const [openKey, setOpenKey] = React.useState<string | null>(null);

  const visible = flags.filter((f) => matches(f, search, type));
  const stats = [
    { key: 'total', label: 'Tổng số cờ', value: flags.length },
    {
      key: 'rollout',
      label: 'Đang phát hành dần',
      value: flags.filter((f) => f.type === FlagType.RELEASE && f.enabled).length
    },
    { key: 'off', label: 'Đang tắt', value: flags.filter((f) => !f.enabled).length },
    {
      key: 'overrides',
      label: 'Ghi đè theo sàn',
      value: flags.reduce((sum, f) => sum + overrideCount(f), 0)
    }
  ];

  return (
    <div className='flex flex-col gap-5'>
      <StatStrip items={stats} ariaLabel='Tóm tắt cờ tính năng' />
      <ZCard aria-label='Danh sách cờ tính năng'>
        <FlagsToolbar search={search} onSearch={setSearch} type={type} onType={setType} />
        <div className='mt-3 pb-2'>
          <FlagsTable flags={visible} onOpen={setOpenKey} />
        </div>
      </ZCard>
      <ZNote>
        <Icons.zInfo size={15} className='text-z-muted mt-px shrink-0' aria-hidden='true' />
        {FLAGS_SAMPLE_NOTE}
      </ZNote>
      <FlagSheet
        flag={openKey ? (byKey.get(openKey) ?? null) : null}
        tenants={tenants}
        plans={plans}
        planFeatures={planFeatures}
        onClose={() => setOpenKey(null)}
        onUpdate={handleUpdate}
      />
    </div>
  );
}

export function FlagsView() {
  const flags = useFeatureFlags();
  const tenants = useTenants();
  const plans = usePlans();
  const subscriptions = useSubscriptions();

  const planFeatures = React.useMemo(() => {
    const map = tenantPlanMap(plans.data ?? [], subscriptions.data ?? []);
    return Object.fromEntries(
      Object.entries(map).map(([code, info]) => [code, info.plan.features])
    );
  }, [plans.data, subscriptions.data]);

  if (flags.isLoading || tenants.isLoading || plans.isLoading || subscriptions.isLoading) {
    return (
      <ZCard aria-busy='true'>
        <ZCardBody className='text-z-muted flex-row items-center justify-center gap-2 py-12 text-[13px]'>
          <Icons.spinner className='size-4 animate-spin' aria-hidden='true' /> Đang tải cờ tính năng
        </ZCardBody>
      </ZCard>
    );
  }

  return (
    <FlagsWorkspace
      initial={flags.data ?? []}
      tenants={tenants.data ?? []}
      plans={plans.data ?? []}
      planFeatures={planFeatures}
    />
  );
}
