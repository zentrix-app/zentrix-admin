'use client';

import * as React from 'react';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { LoadErrorNote } from '@/components/zentrix/load-error';
import { ADMIN_ROUTES, NavCountKey, routeCapability } from '@/config/admin-nav-config';
import { useNavCounts, type NavCount } from '@/features/navigation/use-nav-counts';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { useTenantNames } from '@/features/team/hooks/use-tenant-names';
import { hasFailed } from '@/lib/query-group';
import { cn } from '@/lib/utils';
import { useNotices } from '../api/queries';
import { NoticeLevel, type NoticeDto } from '../api/types';
import { NoticeList } from './notice-list';

const FAILED_TEXT = 'Không đọc được số việc cần xử lý';
const LOADING_TEXT = 'Đang đếm việc cần xử lý';
const NONE_TEXT = 'Không có việc cần xử lý';

const TASKS: { key: NavCountKey; label: string; href: string }[] = [
  { key: NavCountKey.WITHDRAWALS, label: 'lệnh rút chờ xử lý', href: ADMIN_ROUTES.withdrawals },
  { key: NavCountKey.STATEMENTS, label: 'sao kê lỗi trong 7 ngày', href: ADMIN_ROUTES.statements },
  {
    key: NavCountKey.INGEST_FAILURES,
    label: 'dòng dữ liệu bị từ chối',
    href: ADMIN_ROUTES.ingestFailures
  }
];

const NO_NOTICES: NoticeDto[] = [];
const pathOf = (href: string) => href.split(/[?#]/)[0];

function summaryOf(counts: NavCount[], pending: number): string {
  if (pending) return `${pending} việc cần xử lý`;
  if (counts.includes(null)) return FAILED_TEXT;
  return counts.includes(undefined) ? LOADING_TEXT : NONE_TEXT;
}

// Waiting work and live warnings; it informs and never blocks anything
export function NoticeBell() {
  const [open, setOpen] = React.useState(false);
  const counts = useNavCounts();
  const notices = useNotices();
  const { can } = useCurrentAdmin();
  const tenantNames = useTenantNames();
  const failed = hasFailed(notices);
  const items = notices.data ?? NO_NOTICES;
  const tasks = TASKS.filter((t) => counts[t.key]);
  const sources = [...TASKS.map((t) => counts[t.key]), failed ? null : notices.data?.length];
  const pending = sources.reduce<number>((n, count) => n + (count ?? 0), 0);
  const summary = summaryOf(sources, pending);
  const critical = items.some((n) => n.level === NoticeLevel.CRITICAL);
  const close = () => setOpen(false);
  const canOpen = (href: string) => {
    const needed = routeCapability(pathOf(href));
    return !needed || can(needed);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type='button'
          aria-label={summary}
          title={summary}
          className='border-z-line bg-z-surface text-z-text2 hover:bg-z-hover hover:text-z-fg relative inline-flex size-[34px] cursor-pointer items-center justify-center rounded-xl border'
        >
          <Icons.zBell size={16} />
          {pending > 0 && (
            <span
              className={cn(
                'absolute top-[7px] right-2 size-2 rounded-full shadow-[0_0_0_2px_var(--z-surface)]',
                critical ? 'bg-z-down' : 'bg-z-badge'
              )}
            />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align='end'
        aria-label='Việc cần xử lý'
        className='bg-z-surface border-z-line text-z-fg shadow-z-pop flex max-h-[70vh] w-[360px] max-w-[calc(100vw-32px)] flex-col gap-1 overflow-y-auto rounded-2xl p-2'
      >
        <h2 className='m-0 px-2.5 pt-2 pb-1 text-[13px] font-semibold'>{summary}</h2>
        {tasks.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            onClick={close}
            className='hover:bg-z-hover flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12px]'
          >
            <span className='bg-z-warn-soft text-z-warn-text inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold'>
              {counts[t.key]}
            </span>
            <span className='flex-1'>{t.label}</span>
            <Icons.chevronRight className='text-z-muted size-3.5' aria-hidden='true' />
          </Link>
        ))}
        {failed && <LoadErrorNote title='Không tải được cảnh báo.' query={notices} />}
        <NoticeList
          notices={items}
          tenantName={(code) => tenantNames.get(code) ?? code}
          canOpen={canOpen}
          onNavigate={close}
        />
      </PopoverContent>
    </Popover>
  );
}
