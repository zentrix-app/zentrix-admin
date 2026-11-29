import * as React from 'react';
import { ZCard, ZCardBody } from '@/components/zentrix/primitives';

interface StepCardProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export function StepCard({ title, description, action, children }: StepCardProps) {
  return (
    <ZCard aria-label={title}>
      <div className='flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4'>
        <div>
          <h2 className='m-0 text-[18px] font-semibold'>{title}</h2>
          <p className='text-z-muted m-0 mt-1 text-[12px]'>{description}</p>
        </div>
        {action}
      </div>
      <ZCardBody className='gap-5'>{children}</ZCardBody>
    </ZCard>
  );
}
