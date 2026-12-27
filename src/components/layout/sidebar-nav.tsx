'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icons } from '@/components/icons';
import { isActivePath, visibleNavGroups, type AdminNavGroup } from '@/config/admin-nav-config';
import { useNavCounts } from '@/features/navigation/use-nav-counts';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { cn } from '@/lib/utils';

// Rows shrink with the window, so all entries fit without scrolling from 900px of height
const linkClass =
  'text-z-text2 hover:bg-z-hover hover:text-z-text2 flex h-[clamp(28px,3.1dvh,36px)] shrink-0 items-center gap-2.5 rounded-[10px] border border-transparent pointer-coarse:h-11 px-2.5 text-[13px] font-medium';
const linkActiveClass =
  'bg-z-surface text-z-fg border-z-card-line shadow-z-elev hover:bg-z-surface hover:text-z-fg';
const labelClass =
  'text-z-muted px-2.5 pb-0.5 text-[11px] leading-4 font-semibold tracking-[0.06em] uppercase';
const iconBoxClass =
  'text-z-muted inline-flex size-[22px] shrink-0 items-center justify-center rounded-[7px]';

const countClass =
  'bg-z-warn-soft text-z-warn-text inline-flex h-[18px] items-center rounded-full px-1.5 text-[10.5px] font-semibold';
const COUNT_FAILED = 'Không đọc được số việc cần xử lý';

function NavGroup({ group, onNavigate }: { group: AdminNavGroup; onNavigate?: () => void }) {
  const pathname = usePathname();
  const counts = useNavCounts();
  return (
    <nav aria-label={group.label}>
      <div className={labelClass}>{group.label}</div>
      <div className='flex flex-col gap-px'>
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
              className={cn(linkClass, active && linkActiveClass)}
            >
              <span className={cn(iconBoxClass, active && 'text-z-fg')}>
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

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { can } = useCurrentAdmin();
  return visibleNavGroups(can).map((group) => (
    <NavGroup key={group.label} group={group} onNavigate={onNavigate} />
  ));
}
