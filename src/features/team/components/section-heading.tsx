import * as React from 'react';

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

// Canvas .ch with an optional muted subtitle under the h2
export function SectionHeading({ title, subtitle, action }: SectionHeadingProps) {
  return (
    <div className='flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4'>
      <div className='min-w-0'>
        <h2 className='m-0 text-[15px] font-semibold'>{title}</h2>
        {subtitle && <div className='text-z-muted mt-0.5 text-[11px]'>{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}
