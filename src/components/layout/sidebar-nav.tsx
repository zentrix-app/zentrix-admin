'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icons } from '@/components/icons';
import { isActivePath, visibleNavGroups, type AdminNavGroup } from '@/config/admin-nav-config';
import { useNavCounts } from '@/features/navigation/use-nav-counts';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { cn } from '@/lib/utils';
import { SidebarSavedViews } from './sidebar-saved-views';

export const sideLinkClass =
  'text-z-text2 hover:bg-z-hover hover:text-z-text2 flex h-9 items-center gap-2.5 rounded-[10px] border border-transparent pointer-coarse:h-11 px-2.5 text-[13px] font-medium';
export const sideLinkActiveClass =
  'bg-z-surface text-z-fg border-z-card-line shadow-z-elev hover:bg-z-surface hover:text-z-fg';
export const sideLabelClass =
  'text-z-muted px-2.5 pb-1 text-[11px] font-semibold tracking-[0.06em] uppercase';
export const sideIconBoxClass =
  'text-z-muted inline-flex size-[22px] shrink-0 items-center justify-center rounded-[7px]';

const countClass =
  'bg-z-warn-soft text-z-warn-text inline-flex h-[18px] items-center rounded-full px-1.5 text-[10.5px] font-semibold';
const COUNT_FAILED = 'Không đọc được số việc cần xử lý';

function NavGroup({ group, onNavigate }: { group: AdminNavGroup; onNavigate?: () => void }) {
  const pathname = usePathname();
  const counts = useNavCounts();
  return (
    <nav aria-label={group.label}>
      <div className={sideLabelClass}>{group.label}</div>
      <div className='flex flex-col gap-0.5'>
        {group.items.map((item) => {
          const active = isActivePath(pathname, item.url);
          const Icon = Icons[item.icon];
          const count = item.countKey ? counts[item.countKey] : undefined;
          return (
            <Link
              key={item.url}
              href={item.url}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(sideLinkClass, active && sideLinkActiveClass)}
            >
              <span className={cn(sideIconBoxClass, active && 'text-z-fg')}>
                <Icon size={16} />
              </span>
              <span className='flex-1 truncate'>{item.title}</span>
              {count ? <span className={countClass}>{count}</span> : null}
              {count === null && (
                <span className={countClass} title={COUNT_FAILED}>
                  <span aria-hidden='true'>?</span>
                  <span className='sr-only'>{COUNT_FAILED}</span>
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

// Analytics group, saved views, then the remaining groups
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { can } = useCurrentAdmin();
  const [first, ...rest] = visibleNavGroups(can);
  return (
    <>
      <NavGroup group={first} onNavigate={onNavigate} />
      <SidebarSavedViews onNavigate={onNavigate} />
      {rest.map((group) => (
        <NavGroup key={group.label} group={group} onNavigate={onNavigate} />
      ))}
    </>
  );
}
