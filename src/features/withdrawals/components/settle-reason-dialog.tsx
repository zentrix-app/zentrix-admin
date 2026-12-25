'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { ReasonField, reasonValid } from '@/features/wallet/components/reason-field';
import { SettleBanner, SettleDialogShell } from './settle-dialog-shell';

interface SettleReasonDialogProps {
  id: string;
  tone: 'up' | 'down';
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  // What the action does, shown above the reason
  effect: React.ReactNode;
  confirmLabel: string;
  placeholder?: string;
  pending: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

// One audited action on a member that only needs a reason; mount it only while open
export function SettleReasonDialog(props: SettleReasonDialogProps) {
  const { id, tone, icon, title, subtitle, effect, confirmLabel, placeholder } = props;
  const { pending, onConfirm, onClose } = props;
  const [reason, setReason] = React.useState('');
  return (
    <SettleDialogShell
      open
      onOpenChange={(open) => !open && !pending && onClose()}
      tone={tone}
      icon={icon}
      title={title}
      subtitle={subtitle}
      actions={
        <>
          <ZButton onClick={onClose} disabled={pending}>
            Huỷ
          </ZButton>
          <ZButton
            variant='primary'
            disabled={!reasonValid(reason) || pending}
            onClick={() => onConfirm(reason.trim())}
          >
            {pending && <Icons.spinner className='size-4 animate-spin' />}
            {confirmLabel}
          </ZButton>
        </>
      }
    >
      <SettleBanner tone={tone} icon={<Icons.zInfo />}>
        {effect}
      </SettleBanner>
      <ReasonField id={id} value={reason} onChange={setReason} placeholder={placeholder} />
    </SettleDialogShell>
  );
}
