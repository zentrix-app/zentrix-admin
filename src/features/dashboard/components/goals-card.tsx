'use client';

import { toast } from 'sonner';
import { ZBar, ZCard, ZPill } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';
import { computeGoals } from '../goals';
import type { OverviewModel } from '../hooks/use-overview-data';

export function GoalsCard({ model, className }: { model: OverviewModel; className?: string }) {
  const goals = computeGoals(model);
  return (
    <ZCard aria-label='Mục tiêu' className={className}>
      <div className='flex flex-wrap items-center justify-between gap-2 px-[18px] pt-4'>
        <h2 className='m-0 text-[14px] font-semibold'>Mục tiêu vận hành</h2>
        <button
          type='button'
          onClick={() => toast.info('Bản mẫu: sửa mục tiêu chưa lưu')}
          className='text-z-primary-text hover:text-z-fg cursor-pointer border-0 bg-transparent p-0 text-[11px] font-semibold'
        >
          Sửa mục tiêu
        </button>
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
              <ZPill tone={goal.met ? 'up' : 'warn'} className='h-5 text-[11px]'>
                {goal.met ? 'Đạt' : 'Chưa đạt'}
              </ZPill>
            </div>
            <ZBar
              value={goal.bar}
              color={goal.met ? 'var(--z-up)' : 'var(--z-warn)'}
              className='h-[5px]'
            />
          </div>
        ))}
      </div>
    </ZCard>
  );
}
