'use client';

import * as React from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { ZButton } from './primitives';

interface ZConfirmProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  // Figures to check before confirming
  children?: React.ReactNode;
  confirmLabel: string;
  pending?: boolean;
  // Something in children still has to be filled in
  confirmDisabled?: boolean;
  onConfirm: () => void;
}

// Yes/no question before an action that is hard to undo; stays open while the call runs
export function ZConfirm(props: ZConfirmProps) {
  const { open, onOpenChange, title, description, confirmLabel, pending, onConfirm, children } =
    props;
  const { confirmDisabled } = props;
  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <AlertDialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop rounded-[20px] p-6 sm:max-w-[460px]'>
        <AlertDialogHeader>
          <AlertDialogTitle className='text-[17px] font-bold'>{title}</AlertDialogTitle>
          <AlertDialogDescription className='text-z-text2 text-[13px]'>
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter className='mt-2 gap-2'>
          <ZButton onClick={() => onOpenChange(false)} disabled={pending}>
            Để sau
          </ZButton>
          <ZButton variant='primary' onClick={onConfirm} disabled={pending || confirmDisabled}>
            {pending ? 'Đang xử lý…' : confirmLabel}
          </ZButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
