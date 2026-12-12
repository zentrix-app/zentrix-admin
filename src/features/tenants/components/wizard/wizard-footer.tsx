'use client';

import * as React from 'react';
import Link from 'next/link';
import { ZButton } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';

interface WizardFooterProps {
  onBack?: () => void;
  onSaveDraft: () => void;
  nextLabel: React.ReactNode;
  nextDisabled?: boolean;
  hint?: React.ReactNode;
}

// Submit lives in the step form; "next" is its submit button
export function WizardFooter({
  onBack,
  onSaveDraft,
  nextLabel,
  nextDisabled,
  hint
}: WizardFooterProps) {
  return (
    <div className='flex flex-wrap justify-between gap-2.5 pt-1'>
      {onBack ? (
        <ZButton onClick={onBack}>Quay lại</ZButton>
      ) : (
        <ZButton asChild>
          <Link href={ADMIN_ROUTES.tenants}>Huỷ</Link>
        </ZButton>
      )}
      <div className='flex flex-wrap items-center gap-2.5'>
        {hint && <span className='text-z-muted text-[11px]'>{hint}</span>}
        <ZButton onClick={onSaveDraft}>Lưu nháp</ZButton>
        <ZButton
          type='submit'
          variant='primary'
          disabled={nextDisabled}
          className='disabled:opacity-55'
        >
          {nextLabel}
        </ZButton>
      </div>
    </div>
  );
}
