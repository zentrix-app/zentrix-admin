'use client';

import Link from 'next/link';
import { Icons } from '@/components/icons';
import { ADMIN_ROUTES, NavCountKey } from '@/config/admin-nav-config';
import { useNavCounts } from '@/features/navigation/use-nav-counts';
import { HeaderBreadcrumb } from './header-breadcrumb';
import { useHeaderSlot } from './header-slot';
import { MobileMenu } from './mobile-nav';
import { ThemeToggle } from './theme-toggle';

const FAILED_TEXT = 'Không đọc được số việc cần xử lý';
const LOADING_TEXT = 'Đang đếm việc cần xử lý';
const NONE_TEXT = 'Không có việc cần xử lý';

// Bell points at whatever needs an operator: withdrawals under review first, then statements
function AttentionBell() {
  const counts = useNavCounts();
  const sources = [counts[NavCountKey.WITHDRAWALS], counts[NavCountKey.STATEMENTS]];
  const [withdrawals, statements] = sources.map((count) => count ?? 0);
  const pending = withdrawals + statements;
  const href = withdrawals > 0 || !statements ? ADMIN_ROUTES.withdrawals : ADMIN_ROUTES.statements;
  const partial = sources.includes(undefined) ? LOADING_TEXT : NONE_TEXT;
  const idle = sources.includes(null) ? FAILED_TEXT : partial;
  return (
    <Link
      href={href}
      aria-label={pending ? `${pending} việc cần xử lý` : idle}
      title={pending ? undefined : idle}
      className='border-z-line bg-z-surface text-z-text2 hover:bg-z-hover hover:text-z-fg relative inline-flex size-[34px] items-center justify-center rounded-xl border'
    >
      <Icons.zBell size={16} />
      {pending > 0 && (
        <span className='bg-z-badge absolute top-[7px] right-2 size-2 rounded-full shadow-[0_0_0_2px_var(--z-surface)]' />
      )}
    </Link>
  );
}

// Default right-side actions, reused by pages that swap the header content
export function HeaderActions() {
  return (
    <>
      <ThemeToggle />
      <AttentionBell />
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
