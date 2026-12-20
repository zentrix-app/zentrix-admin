'use client';

import * as React from 'react';
import type { ZTone } from '@/components/zentrix/primitives';
import { useAdminAuth } from '@/hooks/use-admin-auth';
import { useNow } from '@/hooks/use-now';
import { cn } from '@/lib/utils';
import { formatTime } from '../lib/format';
import { ZModal } from './z-modal';

const AUDIT_FALLBACK_ACTOR = 'Quản trị viên';

type SettleTone = Extract<ZTone, 'up' | 'down'>;

const BANNER_TONE: Record<SettleTone, { box: string; icon: string }> = {
  up: { box: 'bg-z-warn-soft border-z-warn-soft', icon: 'text-z-warn' },
  down: { box: 'bg-z-down-soft border-z-down-soft', icon: 'text-z-down' }
};

interface SettleDialogShellProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tone: SettleTone;
  icon: React.ReactNode;
  title: React.ReactNode;
  subtitle: React.ReactNode;
  actions: React.ReactNode;
  children: React.ReactNode;
}

// Confirm and refund modal: icon header, body, audit line plus actions in the footer
export function SettleDialogShell({
  open,
  onOpenChange,
  tone,
  icon,
  title,
  subtitle,
  actions,
  children
}: SettleDialogShellProps) {
  const { admin } = useAdminAuth();
  const now = useNow();
  const actor = admin?.email ?? AUDIT_FALLBACK_ACTOR;
  return (
    <ZModal
      open={open}
      onOpenChange={onOpenChange}
      tone={tone}
      danger={tone === 'down'}
      icon={icon}
      title={title}
      subtitle={subtitle}
      className='max-w-[560px]'
      footer={
        <div className='flex w-full flex-wrap items-center justify-between gap-2.5'>
          <span className='text-z-muted text-[11px]'>
            Ghi vào nhật ký: {actor} · {formatTime(now)}
          </span>
          <div className='flex flex-wrap gap-2.5'>{actions}</div>
        </div>
      }
    >
      {children}
    </ZModal>
  );
}

// Canvas `.banner` with a leading icon, used as the dialog warning
export function SettleBanner({
  tone,
  icon,
  children
}: {
  tone: SettleTone;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const palette = BANNER_TONE[tone];
  return (
    <div className={cn('flex items-start gap-3.5 rounded-2xl border px-3.5 py-3', palette.box)}>
      <span aria-hidden='true' className={cn('mt-px shrink-0 [&_svg]:size-4', palette.icon)}>
        {icon}
      </span>
      <span className='text-z-text2 text-[12px]'>{children}</span>
    </div>
  );
}
