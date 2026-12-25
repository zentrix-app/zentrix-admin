'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { ReasonField, reasonValid } from '@/features/wallet/components/reason-field';
import { ZModal } from '@/features/withdrawals/components/z-modal';

interface ReasonDialogProps {
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  placeholder?: string;
  pending: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

// Asks why before a decision that goes to the audit log; mount it only while open
export function ReasonDialog(props: ReasonDialogProps) {
  const { title, description, confirmLabel, placeholder, pending, onConfirm, onClose } = props;
  const [reason, setReason] = React.useState('');
  return (
    <ZModal
      open
      onOpenChange={(open) => !open && !pending && onClose()}
      tone='warn'
      icon={<Icons.alertCircle className='size-4' />}
      title={title}
      subtitle={description}
      footer={
        <>
          <ZButton onClick={onClose} disabled={pending}>
            Để sau
          </ZButton>
          <ZButton
            variant='primary'
            disabled={!reasonValid(reason) || pending}
            onClick={() => onConfirm(reason.trim())}
          >
            {pending ? 'Đang xử lý…' : confirmLabel}
          </ZButton>
        </>
      }
    >
      <ReasonField
        id='decision-reason'
        value={reason}
        onChange={setReason}
        placeholder={placeholder}
        disabled={pending}
      />
    </ZModal>
  );
}
