'use client';

import * as React from 'react';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';

interface WizardFooterProps {
  onBack?: () => void;
  nextLabel: React.ReactNode;
  busy?: boolean;
}

// Submit lives in the step form; "next" is its submit button
export function WizardFooter({ onBack, nextLabel, busy }: WizardFooterProps) {
  return (
    <div className='flex flex-wrap justify-between gap-2.5 pt-1'>
      {onBack ? (
        <ZButton onClick={onBack} disabled={busy}>
          Quay lại
        </ZButton>
      ) : (
        <ZButton asChild>
          <Link href={ADMIN_ROUTES.tenants}>Huỷ</Link>
        </ZButton>
      )}
      <ZButton type='submit' variant='primary' disabled={busy} className='disabled:opacity-55'>
        {busy && <Icons.spinner className='size-4 animate-spin' />}
        {nextLabel}
      </ZButton>
    </div>
  );
}
