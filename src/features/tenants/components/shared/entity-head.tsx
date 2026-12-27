import * as React from 'react';
import { cn } from '@/lib/utils';

interface EntityHeadProps {
  mark: React.ReactNode;
  title: React.ReactNode;
  // Inline next to the h1 (status pill)
  badge?: React.ReactNode;
  subtitle: React.ReactNode;
  actions?: React.ReactNode;
  // Wizard head is slightly tighter than the tenant detail head
  compact?: boolean;
}

// Canvas `.ph` with a logo tile spanning the title and subtitle lines
export function EntityHead({ mark, title, badge, subtitle, actions, compact }: EntityHeadProps) {
  return (
    <div className='flex flex-wrap items-end justify-between gap-4'>
      <div className={cn('flex min-w-0 items-center', compact ? 'gap-3.5' : 'gap-4')}>
        {mark}
        <div className='min-w-0'>
          <div className='flex flex-wrap items-center gap-2.5'>
            <h1 className='m-0 text-[28px] leading-[1.2] font-bold tracking-[-0.02em] max-[760px]:text-2xl'>
              {title}
            </h1>
            {badge}
          </div>
          <div className={cn('text-z-muted text-[12px]', !compact && 'mt-0.5')}>{subtitle}</div>
        </div>
      </div>
      {actions && <div className='flex flex-wrap gap-2.5'>{actions}</div>}
    </div>
  );
}
