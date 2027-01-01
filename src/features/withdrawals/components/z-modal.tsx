'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Icons } from '@/components/icons';
import { DialogOverlay, DialogPortal } from '@/components/ui/dialog';
import { ZIconTile, type ZTone } from '@/components/zentrix/primitives';
import { cn } from '@/lib/utils';

interface ZModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tone: ZTone;
  icon: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
  // Red frame for irreversible money actions
  danger?: boolean;
  className?: string;
}

// Canvas `.ovl` + `.modal`: icon header with close, body, sunken footer
export function ZModal({
  open,
  onOpenChange,
  tone,
  icon,
  title,
  subtitle,
  footer,
  children,
  danger,
  className
}: ZModalProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className='bg-z-scrim' />
        <DialogPrimitive.Content
          className={cn(
            'bg-z-surface text-z-fg shadow-z-pop fixed top-[120px] left-1/2 z-50 flex max-h-[calc(100dvh-160px)] w-[calc(100%-32px)] max-w-[520px] -translate-x-1/2 flex-col overflow-hidden rounded-[24px] border outline-none max-[760px]:top-6 max-[760px]:max-h-[calc(100dvh-48px)] [@media(max-height:480px)]:top-3! [@media(max-height:480px)]:max-h-[calc(100dvh-24px)]!',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 duration-200',
            danger ? 'border-z-down-soft' : 'border-z-line',
            className
          )}
        >
          <div className='flex items-start gap-3.5 px-6 pt-6 max-[760px]:px-4 max-[760px]:pt-4'>
            <ZIconTile tone={tone}>{icon}</ZIconTile>
            <div className='min-w-0'>
              <DialogPrimitive.Title className='m-0 text-lg leading-snug font-semibold'>
                {title}
              </DialogPrimitive.Title>
              {subtitle && (
                <DialogPrimitive.Description className='text-z-muted mt-0.5 text-[12px]'>
                  {subtitle}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close
              aria-label='Đóng'
              className='text-z-muted hover:bg-z-hover hover:text-z-fg focus-visible:outline-z-primary ml-auto inline-flex size-9 pointer-coarse:size-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] focus-visible:outline-2'
            >
              <Icons.x className='size-[18px]' />
            </DialogPrimitive.Close>
          </div>
          <div className='flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain px-6 py-5 max-[760px]:px-4'>
            {children}
          </div>
          <div className='border-z-line-soft bg-z-sunken flex flex-wrap items-center justify-end gap-2.5 border-t px-6 py-4 max-[760px]:px-4'>
            {footer}
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </DialogPrimitive.Root>
  );
}
