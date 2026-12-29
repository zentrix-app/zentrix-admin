'use client';

import * as React from 'react';
import { ZBar, ZCard, ZPill, type ZTone } from '@/components/zentrix/primitives';
import { useTenants } from '@/features/tenants/api/queries';
import { cn } from '@/lib/utils';
import { computeGoals, GoalStatus } from '../goals';
import type { OverviewModel } from '../hooks/use-overview-data';

const STATUS_META: Record<GoalStatus, { label: string; tone: ZTone; color: string }> = {
  [GoalStatus.MET]: { label: 'Đạt', tone: 'up', color: 'var(--z-up)' },
  [GoalStatus.MISSED]: { label: 'Chưa đạt', tone: 'warn', color: 'var(--z-warn)' },
  [GoalStatus.NO_DATA]: { label: 'Chưa có dữ liệu', tone: 'neu', color: 'var(--z-muted)' }
};

export function GoalsCard({ model, className }: { model: OverviewModel; className?: string }) {
  const { data: tenants } = useTenants();
  const active = React.useMemo(
    () => tenants && new Set(tenants.filter((t) => t.isActive).map((t) => t.code)),
    [tenants]
  );
  const goals = computeGoals(model, active);
  return (
    <ZCard aria-label='Mục tiêu' className={className}>
      <div className='flex flex-wrap items-center justify-between gap-2 px-[18px] pt-4'>
        <h2 className='m-0 text-[14px] font-semibold'>Mục tiêu vận hành</h2>
      </div>
      <div className='mt-2.5 grid grid-cols-2 max-[640px]:grid-cols-1'>
        {goals.map((goal, i) => (
          <div
            key={goal.key}
            className={cn(
              'border-z-line-soft flex flex-col gap-2 border-t px-[18px] py-3.5',
              i % 2 === 1 && 'border-l max-[640px]:border-l-0'
            )}
          >
            <div className='text-z-muted flex justify-between gap-2 text-[11px]'>
              <span>{goal.label}</span>
              <span>{goal.target}</span>
            </div>
            <div className='flex items-baseline gap-2'>
              <span className='num text-[18px] font-bold'>{goal.value}</span>
              <ZPill tone={STATUS_META[goal.status].tone} className='h-5 text-[11px]'>
                {STATUS_META[goal.status].label}
              </ZPill>
            </div>
            <ZBar value={goal.bar} color={STATUS_META[goal.status].color} className='h-[5px]' />
          </div>
        ))}
      </div>
    </ZCard>
  );
}
