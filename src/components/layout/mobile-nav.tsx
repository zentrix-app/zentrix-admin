'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { SidebarContent } from './app-sidebar';

// Menu button shown under 900px; the sidebar opens in a sheet
export function MobileMenu() {
  const [open, setOpen] = React.useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type='button'
          aria-label='Mở menu'
          className='border-z-line bg-z-surface text-z-text2 hidden size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border max-[900px]:inline-flex'
        >
          <Icons.panelLeft className='size-[18px]' />
        </button>
      </SheetTrigger>
      <SheetContent
        side='left'
        className='bg-z-side flex w-[280px] flex-col gap-[18px] overflow-y-auto px-3 py-4'
      >
        <SheetTitle className='sr-only'>Điều hướng</SheetTitle>
        {/* Room for the sheet's close button */}
        <SidebarContent onNavigate={() => setOpen(false)} brandClassName='pr-9' />
      </SheetContent>
    </Sheet>
  );
}
