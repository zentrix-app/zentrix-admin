'use client';

import { NoticeBell } from '@/features/notices/components/notice-bell';
import { HeaderBreadcrumb } from './header-breadcrumb';
import { useHeaderSlot } from './header-slot';
import { MobileMenu } from './mobile-nav';
import { ThemeToggle } from './theme-toggle';

// Default right-side actions, reused by pages that swap the header content
export function HeaderActions() {
  return (
    <>
      <ThemeToggle />
      <NoticeBell />
    </>
  );
}

// Page header bar: breadcrumb + actions by default; pages can swap in their own content
export default function Header() {
  const { content } = useHeaderSlot();
  return (
    <header className='border-z-line-soft flex min-h-[61px] shrink-0 flex-wrap items-center gap-2.5 border-b px-7 py-3 max-[900px]:gap-2 max-[900px]:px-4'>
      <MobileMenu />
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
