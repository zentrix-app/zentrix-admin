'use client';

import * as React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { zButtonVariants } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

const DANGER_CLASS = 'bg-z-down border-transparent text-white hover:opacity-90 hover:text-white';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  danger?: boolean;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  danger
}: ConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className='bg-z-surface border-z-card-line text-z-fg shadow-z-pop rounded-xl sm:max-w-[440px]'>
        <AlertDialogHeader>
          <AlertDialogTitle className='text-[16px]'>{title}</AlertDialogTitle>
          <AlertDialogDescription className='text-z-muted text-[13px]'>
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className='gap-2.5'>
          <AlertDialogCancel className={zButtonVariants()}>Huỷ</AlertDialogCancel>
          <AlertDialogAction
            className={cn(zButtonVariants({ variant: 'primary' }), danger && DANGER_CLASS)}
            onClick={onConfirm}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
