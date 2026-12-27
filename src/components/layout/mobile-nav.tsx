'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icons } from '@/components/icons';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ADMIN_MOBILE_NAV_ITEMS, isActivePath } from '@/config/admin-nav-config';
import { useNavCounts, type NavCount } from '@/features/navigation/use-nav-counts';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { cn } from '@/lib/utils';
import { SidebarContent } from './app-sidebar';

const TAB_CLASS =
  'text-z-muted flex h-14 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-z-primary';
const MAX_BADGE = 99;

function TabIcon({ icon, count }: { icon: keyof typeof Icons; count?: NavCount }) {
  const Icon = Icons[icon];
  return (
    <span className='relative'>
      <Icon size={20} aria-hidden='true' />
      {count ? (
        <span className='bg-z-badge absolute -top-1.5 left-3 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white'>
          {count > MAX_BADGE ? `${MAX_BADGE}+` : count}
          <span className='sr-only'> việc đang chờ</span>
        </span>
      ) : null}
    </span>
  );
}

// The whole sidebar in a sheet, for the pages without a tab of their own
function MenuTab() {
  const [open, setOpen] = React.useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button type='button' className={TAB_CLASS}>
          <TabIcon icon='panelLeft' />
          Menu
        </button>
      </SheetTrigger>
      <SheetContent
        side='left'
        className='bg-z-side flex w-[280px] flex-col gap-[18px] overflow-y-auto px-3 pt-[max(16px,env(safe-area-inset-top))] pb-[max(16px,env(safe-area-inset-bottom))]'
      >
        <SheetTitle className='sr-only'>Điều hướng</SheetTitle>
        {/* Room for the sheet's close button */}
        <SidebarContent onNavigate={() => setOpen(false)} brandClassName='pr-9' />
      </SheetContent>
    </Sheet>
  );
}

// Bottom tab bar shown while the sidebar is hidden (under 900px)
export function MobileTabBar() {
  const pathname = usePathname();
  const counts = useNavCounts();
  const { can } = useCurrentAdmin();
  const items = ADMIN_MOBILE_NAV_ITEMS.filter((item) => !item.capability || can(item.capability));
  return (
    <nav
      aria-label='Điều hướng nhanh'
      className='bg-z-surface border-z-line fixed inset-x-0 bottom-0 z-40 hidden border-t pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] max-[900px]:flex'
    >
      {items.map((item) => {
        const active = isActivePath(pathname, item.url);
        return (
          <Link
            key={item.url}
            href={item.url}
            aria-current={active ? 'page' : undefined}
            className={cn(TAB_CLASS, active && 'text-z-primary-text font-semibold')}
          >
            <TabIcon icon={item.icon} count={item.countKey && counts[item.countKey]} />
            <span className='max-w-full truncate px-0.5'>{item.shortTitle ?? item.title}</span>
          </Link>
        );
      })}
      <MenuTab />
    </nav>
  );
}
