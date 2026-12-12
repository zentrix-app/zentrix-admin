'use client';

import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { ADMIN_ROUTES } from '@/config/admin-nav-config';
import { HeaderBreadcrumb } from './header-breadcrumb';
import { useHeaderSlot } from './header-slot';
import { MobileMenu } from './mobile-nav';
import { ThemeToggle } from './theme-toggle';

// Default right-side actions, reused by pages that swap the header content
export function HeaderActions() {
  return (
    <>
      <ZButton asChild size='sm' className='max-[520px]:w-8 max-[520px]:px-0'>
        <Link href={ADMIN_ROUTES.tenantNew} aria-label='Thêm sàn'>
          <Icons.add /> <span className='max-[520px]:hidden'>Thêm sàn</span>
        </Link>
      </ZButton>
      <ThemeToggle />
      <Link
        href={ADMIN_ROUTES.notifications}
        aria-label='Thông báo'
        className='border-z-line bg-z-surface text-z-text2 hover:bg-z-hover hover:text-z-fg relative inline-flex size-[34px] items-center justify-center rounded-xl border'
      >
        <Icons.zBell size={16} />
        <span className='bg-z-badge absolute top-[7px] right-2 size-2 rounded-full shadow-[0_0_0_2px_var(--z-surface)]' />
      </Link>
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
