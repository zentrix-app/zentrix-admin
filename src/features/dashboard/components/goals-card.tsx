'use client';

import * as React from 'react';
import { ZCard, ZPill, type ZTone } from '@/components/zentrix/primitives';
import { useTenants } from '@/features/tenants/api/queries';
import { cn } from '@/lib/utils';
import { computeGoals, GoalStatus } from '../goals';
import type { OverviewModel } from '../hooks/use-overview-data';

const STATUS_META: Record<GoalStatus, { label: string; tone: ZTone }> = {
  [GoalStatus.MET]: { label: 'Đạt', tone: 'up' },
  [GoalStatus.MISSED]: { label: 'Chưa đạt', tone: 'warn' },
  [GoalStatus.NO_DATA]: { label: 'Chưa có dữ liệu', tone: 'neu' }
};

export function GoalsCard({ model, className }: { model: OverviewModel; className?: string }) {
  const { data: tenants } = useTenants();
  const active = React.useMemo(
    () => tenants && new Set(tenants.filter((t) => t.isActive).map((t) => t.code)),
    [tenants]
  );
  const goals = computeGoals(model, active);
  return (
    <ZCard aria-label='Mục tiêu' className={cn('@container', className)}>
      <h2 className='m-0 px-[18px] pt-4 text-[14px] font-semibold'>Mục tiêu vận hành</h2>
      <ul className='m-0 mt-1.5 grid list-none p-0 pb-1.5 @3xl:grid-cols-2'>
        {goals.map((goal) => (
          <li
            key={goal.key}
            className='border-z-line-soft flex flex-wrap items-center gap-x-3 gap-y-1 border-t px-[18px] py-2.5 first:border-t-0 @3xl:nth-2:border-t-0'
          >
            <span className='min-w-0 flex-1 text-[13px]'>
              {goal.label} <span className='text-z-muted text-[11px]'>{goal.target}</span>
            </span>
            {goal.status !== GoalStatus.NO_DATA && (
              <span className='num text-[13px] font-bold'>{goal.value}</span>
            )}
            <ZPill tone={STATUS_META[goal.status].tone} className='h-5 text-[11px]'>
              {STATUS_META[goal.status].label}
            </ZPill>
          </li>
        ))}
      </ul>
    </ZCard>
  );
}
