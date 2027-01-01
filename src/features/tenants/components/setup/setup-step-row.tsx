import * as React from 'react';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import type { SetupStepStatus } from '../../utils/setup-steps';

interface SetupStepRowProps {
  index: number;
  title: string;
  status: SetupStepStatus;
  action?: React.ReactNode;
}

export function SetupStepRow({ index, title, status, action }: SetupStepRowProps) {
  const { done, blocked, note } = status;
  return (
    <li className='border-z-line-soft flex flex-wrap items-center gap-x-4 gap-y-2.5 border-t py-3.5 first:border-t-0 first:pt-0 last:pb-0'>
      <span
        aria-hidden='true'
        className={cn(
          'inline-flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-[12px] font-bold',
          done ? 'bg-z-up border-z-up text-z-on-primary' : 'border-z-line2 text-z-muted'
        )}
      >
        {done ? <Icons.zCheck size={14} strokeWidth={2.4} /> : index}
      </span>
      <div className='min-w-0 flex-1 basis-[220px]'>
        <div className='text-[13px] font-semibold'>
          <span className='sr-only'>{done ? 'Đã xong: ' : 'Chưa xong: '}</span>
          {title}
        </div>
        <div className={cn('text-[12px]', blocked ? 'text-z-warn-text' : 'text-z-muted')}>
          {note}
        </div>
      </div>
      {action}
    </li>
  );
}
