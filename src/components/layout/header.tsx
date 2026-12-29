'use client';

import { NoticeBell } from '@/features/notices/components/notice-bell';
import { HeaderBreadcrumb } from './header-breadcrumb';
import { useHeaderSlot } from './header-slot';
import { ThemeToggle } from './theme-toggle';

// Default right-side actions, reused by pages that swap the header content; phones switch the theme in the menu
export function HeaderActions() {
  return (
    <>
      <ThemeToggle className='max-[760px]:hidden' />
      <NoticeBell />
    </>
  );
}

// Page header bar: breadcrumb + actions by default; pages can swap in their own content
export default function Header() {
  const { content } = useHeaderSlot();
  return (
    <header className='border-z-line-soft flex min-h-[61px] shrink-0 flex-wrap items-center gap-2.5 border-b px-7 py-3 max-[900px]:bg-z-bg max-[900px]:sticky max-[900px]:top-0 max-[900px]:z-30 max-[900px]:gap-2 max-[900px]:px-4 max-[900px]:pt-[max(8px,env(safe-area-inset-top))] max-[900px]:pb-2'>
      {content ?? (
        <>
          <HeaderBreadcrumb />
          <span className='flex-1' />
          <HeaderActions />
        </>
      )}
    </header>
  );
}
