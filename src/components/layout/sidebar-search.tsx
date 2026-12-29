'use client';

import { useKBar } from 'kbar';
import { Icons } from '@/components/icons';

// Search box look-alike that opens the command palette
export function SidebarSearch() {
  const { query } = useKBar();
  return (
    <button
      type='button'
      onClick={() => query.toggle()}
      aria-label='Tìm kiếm (Ctrl K)'
      className='border-z-line bg-z-surface text-z-ph hover:border-z-line2 relative flex h-[34px] pointer-coarse:h-11 w-full cursor-pointer items-center rounded-[10px] border pr-12 pl-8 text-left text-[13px]'
    >
      <Icons.zSearch
        size={14}
        className='text-z-muted absolute top-1/2 left-2.5 -translate-y-1/2'
      />
      Tìm…
      <kbd className='border-z-line2 text-z-muted absolute top-1.5 right-2 inline-flex pointer-coarse:hidden h-[22px] items-center rounded-md border px-1.5 font-sans text-[11px]'>
        Ctrl K
      </kbd>
    </button>
  );
}
