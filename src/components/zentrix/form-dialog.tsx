'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { ZButton } from '@/components/zentrix/primitives';

interface FormDialogProps {
  title: string;
  description: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  pending: boolean;
  onSubmit: () => void;
  onClose: () => void;
  children: React.ReactNode;
}

// Small form in a dialog; mount it only while open, so every opening starts from fresh values
export function FormDialog(props: FormDialogProps) {
  const { title, description, submitLabel, pending, onSubmit, onClose, children } = props;
  const { pendingLabel = 'Đang lưu…' } = props;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSubmit();
  };
  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop max-h-[90vh] gap-5 overflow-y-auto rounded-[20px] p-6 sm:max-w-[460px] max-[520px]:p-5'>
        <DialogHeader>
          <DialogTitle className='text-[17px] font-bold'>{title}</DialogTitle>
          <DialogDescription className='text-z-muted text-[12px]'>{description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className='flex flex-col gap-4' noValidate>
          {children}
          <DialogFooter className='mt-1 gap-2'>
            <ZButton onClick={onClose} disabled={pending}>
              Để sau
            </ZButton>
            <ZButton type='submit' variant='primary' disabled={pending}>
              {pending ? pendingLabel : submitLabel}
            </ZButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
