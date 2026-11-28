'use client';

import * as React from 'react';
import { useKBar } from 'kbar';
import { Icons } from '@/components/icons';
import { ThemeToggle } from './theme-toggle';
import { LanguageSwitcher } from './language-switcher';

export default function Header() {
  const { query } = useKBar();

  return (
    <header className='border-z-line-soft flex min-h-[68px] flex-wrap items-center gap-3 border-b px-8 py-3 max-[700px]:px-4 select-none'>
      {/* KBar Search Trigger */}
      <div className='relative max-w-[420px] flex-[1_1_280px]'>
        <span className='text-z-muted absolute top-[11px] left-[13px]'>
          <Icons.zSearch size={16} />
        </span>
        <input
          readOnly
          aria-label='Tìm kiếm tác vụ, lệnh hoặc màn hình'
          placeholder='Tìm kiếm nhanh tính năng, phím tắt...'
          onClick={() => query.toggle()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') query.toggle();
          }}
          className='border-z-line bg-z-surface text-z-fg placeholder:text-z-ph focus-visible:outline-z-primary h-10 w-full cursor-pointer rounded-xl border pr-14 pl-10 text-xs font-medium focus-visible:outline-2 transition-all'
        />
        <span className='border-z-line2 text-z-muted pointer-events-none absolute top-[9px] right-2.5 inline-flex h-[22px] items-center rounded-md border px-1.5 text-[10px] font-mono'>
          ⌘K
        </span>
      </div>

      <span className='flex-1' />

      {/* LAN Gateway Health Indicator */}
      <div className='hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-z-surface border border-z-line text-xs font-medium'>
        <span className='size-2 rounded-full bg-emerald-400 animate-pulse' />
        <span className='text-[11px] font-mono text-z-muted'>
          Backend LAN: <strong className='text-emerald-400 font-bold'>:8080 OK</strong>
        </span>
      </div>

      {/* Language Switcher & Theme Toggle */}
      <div className='flex items-center gap-2'>
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </header>
  );
}
