import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZCard, ZCardBody } from '@/components/zentrix/primitives';

interface StatusNoticeProps {
  icon: keyof typeof Icons;
  title: string;
  detail: React.ReactNode;
  action: React.ReactNode;
}

// Takes the place of a page that cannot be shown
export function StatusNotice({ icon, title, detail, action }: StatusNoticeProps) {
  const Icon = Icons[icon];
  return (
    <main className='flex flex-1 items-center justify-center p-4 md:px-6'>
      <ZCard className='w-full max-w-md'>
        <ZCardBody className='items-center gap-3 py-10 text-center'>
          <Icon className='text-z-muted size-6' aria-hidden='true' />
          <h1 className='m-0 text-[17px] font-bold'>{title}</h1>
          <p className='text-z-muted m-0 text-[13px]'>{detail}</p>
          {action}
        </ZCardBody>
      </ZCard>
    </main>
  );
}
