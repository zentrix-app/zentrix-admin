import * as React from 'react';

interface EntityHeadProps {
  mark: React.ReactNode;
  title: React.ReactNode;
  // Inline next to the h1 (status pill)
  badge?: React.ReactNode;
  subtitle: React.ReactNode;
  actions?: React.ReactNode;
}

// Canvas `.ph` with a logo tile spanning the title and subtitle lines
export function EntityHead({ mark, title, badge, subtitle, actions }: EntityHeadProps) {
  return (
    <div className='flex flex-wrap items-end justify-between gap-4'>
      <div className={'flex min-w-0 items-center gap-4'}>
        {mark}
        <div className='min-w-0'>
          <div className='flex flex-wrap items-center gap-2.5'>
            <h1 className='m-0 text-[28px] leading-[1.2] font-bold tracking-[-0.02em] max-[760px]:text-2xl'>
              {title}
            </h1>
            {badge}
          </div>
          <div className={'text-z-muted mt-0.5 text-[12px]'}>{subtitle}</div>
        </div>
      </div>
      {actions && <div className='flex flex-wrap gap-2.5'>{actions}</div>}
    </div>
  );
}
