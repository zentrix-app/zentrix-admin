'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { useIsStacked } from '@/hooks/use-mobile';

interface ZDetailPaneProps {
  // Only matters as a sheet: beside the list the children show whenever there are any
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

// Detail column of a list; a sheet once the columns stack, where it would open below the fold
export function ZDetailPane({ open, onClose, title, children }: ZDetailPaneProps) {
  const isStacked = useIsStacked();
  if (!isStacked) {
    // Hidden by width too, so a narrow first paint does not flash the column
    return <div className='contents max-[1180px]:hidden'>{children}</div>;
  }
  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent className='bg-z-surface border-z-line text-z-fg w-full gap-0 p-0 sm:max-w-md'>
        <div className='border-z-line-soft flex min-h-14 shrink-0 items-center border-b px-6 pt-[env(safe-area-inset-top)] pr-14 max-[760px]:px-4'>
          <SheetTitle className='text-z-fg truncate text-[15px]'>{title}</SheetTitle>
          <SheetDescription className='sr-only'>Chi tiết và thao tác</SheetDescription>
        </div>
        {/* The card inside gives up its own frame and fills the sheet */}
        <div className='min-h-0 flex-1 overflow-y-auto overscroll-contain [&>section]:min-h-full [&>section]:rounded-none [&>section]:border-0 [&>section]:shadow-none'>
          {children}
        </div>
      </SheetContent>
    </Sheet>
  );
}

// Close button in the head of a detail card beside the list; the sheet brings its own
export function ZDetailClose({ onClose }: { onClose: () => void }) {
  return (
    <button
      type='button'
      aria-label='Đóng chi tiết'
      onClick={onClose}
      className='text-z-muted hover:bg-z-hover hover:text-z-fg focus-visible:outline-z-primary -mr-2 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] focus-visible:outline-2 pointer-coarse:size-11 max-[1180px]:hidden'
    >
      <Icons.close className='size-4' aria-hidden='true' />
    </button>
  );
}

// Buttons at the end of a detail card body; they stay in reach at the bottom of the sheet,
// except on a phone held sideways, where they would cover half of it
export function ZDetailActions({ children }: { children: React.ReactNode }) {
  return (
    <div className='flex flex-col gap-4 empty:hidden max-[1180px]:border-z-line-soft max-[1180px]:bg-z-surface max-[1180px]:sticky [@media(max-height:480px)]:static! max-[1180px]:bottom-0 max-[1180px]:z-10 max-[1180px]:-mx-6 max-[1180px]:mt-auto max-[1180px]:-mb-6 max-[1180px]:gap-2 max-[1180px]:border-t max-[1180px]:px-6 max-[1180px]:pt-3 max-[1180px]:pb-[max(12px,env(safe-area-inset-bottom))] max-[760px]:-mx-4 max-[760px]:-mb-[18px] max-[760px]:px-4'>
      {children}
    </div>
  );
}
