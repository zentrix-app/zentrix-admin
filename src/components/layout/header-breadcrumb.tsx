'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icons } from '@/components/icons';
import {
  isActiveItem,
  isActivePath,
  visibleNavGroups,
  type AdminNavGroup
} from '@/config/admin-nav-config';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { cn } from '@/lib/utils';

export interface Crumb {
  label: string;
  href?: string;
}

// Group › page › sub-path segment; a page this admin may not open is not named
function crumbsFor(pathname: string, groups: AdminNavGroup[]): Crumb[] {
  for (const group of groups) {
    const item = group.items.find((i) => isActiveItem(pathname, i));
    if (!item) continue;
    const crumbs: Crumb[] = [{ label: group.label }, { label: item.title, href: item.url }];
    const tab = item.tabs?.find((t) => isActivePath(pathname, t.url));
    if (tab) return [...crumbs, { label: tab.title }];
    const rest = pathname.slice(item.url.length).split('/').filter(Boolean);
    if (rest.length) crumbs.push({ label: decodeURIComponent(rest[rest.length - 1]) });
    return crumbs;
  }
  return [{ label: 'Zentrix' }];
}

// Presentational breadcrumb; the group crumb hides on narrow phones
export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav
      aria-label='Đường dẫn'
      className={cn(
        'flex min-w-0 flex-1 items-center gap-1.5 text-[13px]',
        crumbs.length > 1 && '[&>*:nth-child(-n+2)]:max-[520px]:hidden'
      )}
    >
      {crumbs.map((c, i) => {
        const last = i === crumbs.length - 1;
        return (
          <React.Fragment key={`${c.label}-${i}`}>
            {i > 0 && <Icons.chevronRight className='text-z-muted size-3.5 shrink-0' />}
            {c.href && !last ? (
              <Link
                href={c.href}
                className='text-z-muted hover:text-z-fg shrink-0 pointer-coarse:py-3'
              >
                {c.label}
              </Link>
            ) : (
              <span
                className={cn('truncate', last ? 'text-z-fg font-semibold' : 'text-z-muted')}
                aria-current={last ? 'page' : undefined}
              >
                {c.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export function HeaderBreadcrumb() {
  const pathname = usePathname();
  const { can } = useCurrentAdmin();
  return <Breadcrumbs crumbs={crumbsFor(pathname, visibleNavGroups(can))} />;
}
