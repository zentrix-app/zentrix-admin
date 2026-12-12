import * as React from 'react';
import { cn } from '@/lib/utils';

interface CardHeadingProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

// Canvas `.ch` with a muted `.xs` line under the h2 (ZCardHeader has no subtitle slot)
export function CardHeading({ title, subtitle, action, className }: CardHeadingProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4',
        className
      )}
    >
      <div className='min-w-0'>
        <h2 className='m-0 text-[15px] font-semibold'>{title}</h2>
        {subtitle && <div className='text-z-muted mt-0.5 text-[11px]'>{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}
