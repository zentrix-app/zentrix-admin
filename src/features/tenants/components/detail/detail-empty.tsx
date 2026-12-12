import * as React from 'react';
import Link from 'next/link';
import { ZButton, ZCard, ZCardBody, ZIconTile } from '@/components/zentrix/primitives';

interface DetailEmptyProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel: string;
  actionHref: string;
  primary?: boolean;
}

export function DetailEmpty({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  primary
}: DetailEmptyProps) {
  return (
    <ZCard>
      <ZCardBody className='items-center gap-3 py-12 text-center'>
        <ZIconTile tone={primary ? 'pri' : 'neu'}>{icon}</ZIconTile>
        <div className='font-semibold'>{title}</div>
        <p className='text-z-muted m-0 max-w-md text-[13px]'>{description}</p>
        <ZButton asChild size='sm' variant={primary ? 'primary' : 'default'}>
          <Link href={actionHref}>{actionLabel}</Link>
        </ZButton>
      </ZCardBody>
    </ZCard>
  );
}
