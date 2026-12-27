'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet';
import { ZIconButton } from '@/components/zentrix/primitives';

interface HeaderToolsProps {
  // Names what the sheet holds, for the icon-only button
  label: string;
  // Marks the button while a filter narrows the page
  active?: boolean;
  children: React.ReactNode;
}

// Page filters and exports in the header; on phones one button opens them in a bottom sheet
export function HeaderTools({ label, active, children }: HeaderToolsProps) {
  return (
    <>
      <div className='flex flex-wrap items-center gap-2.5 max-[760px]:hidden'>{children}</div>
      <Sheet>
        <SheetTrigger asChild>
          <ZIconButton aria-label={label} className='shrink-0 min-[760px]:hidden'>
            <Icons.adjustments className='size-4' aria-hidden='true' />
            {active && (
              <span className='bg-z-primary absolute top-2 right-2 size-2 rounded-full shadow-[0_0_0_2px_var(--z-surface)]' />
            )}
          </ZIconButton>
        </SheetTrigger>
        <SheetContent
          side='bottom'
          className='bg-z-surface border-z-line text-z-fg gap-2.5 rounded-t-[20px] px-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] min-[760px]:hidden'
        >
          <SheetTitle className='text-z-fg mb-1.5 text-[15px]'>Tuỳ chọn trang</SheetTitle>
          <SheetDescription className='sr-only'>{label}</SheetDescription>
          <div className='flex flex-col gap-2.5 [&>button]:w-full'>{children}</div>
        </SheetContent>
      </Sheet>
    </>
  );
}
