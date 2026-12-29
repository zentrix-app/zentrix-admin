import Link from 'next/link';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { NoticeLevel, type NoticeDto } from '../api/types';

const LEVEL_META: Record<NoticeLevel, { icon: string; label: string }> = {
  [NoticeLevel.CRITICAL]: { icon: 'text-z-down', label: 'Khẩn cấp' },
  [NoticeLevel.WARN]: { icon: 'text-z-warn', label: 'Cảnh báo' }
};

interface NoticeListProps {
  notices: NoticeDto[];
  tenantName: (code: string) => string;
  // Pages this admin may not open are shown as plain text
  canOpen: (href: string) => boolean;
  onNavigate?: () => void;
}

const ROW_CLASS = 'flex items-start gap-2.5 rounded-xl p-2.5';

function NoticeBody({ notice, tenant }: { notice: NoticeDto; tenant?: string }) {
  const meta = LEVEL_META[notice.level];
  return (
    <>
      <Icons.alertCircle className={cn('mt-px size-4 shrink-0', meta.icon)} aria-hidden='true' />
      <span className='min-w-0 flex-1 text-[12px]'>
        <span className='sr-only'>{meta.label}: </span>
        <span className='text-z-fg block font-semibold'>{notice.title}</span>
        <span className='text-z-muted block break-words'>
          {[tenant, notice.detail].filter(Boolean).join(' · ')}
        </span>
      </span>
    </>
  );
}

export function NoticeList({ notices, tenantName, canOpen, onNavigate }: NoticeListProps) {
  return (
    <ul className='m-0 flex list-none flex-col gap-0.5 p-0'>
      {notices.map((n) => {
        const body = <NoticeBody notice={n} tenant={n.tenantCode && tenantName(n.tenantCode)} />;
        return (
          <li key={n.key}>
            {n.href && canOpen(n.href) ? (
              <Link
                href={n.href}
                onClick={onNavigate}
                className={cn(ROW_CLASS, 'hover:bg-z-hover')}
              >
                {body}
              </Link>
            ) : (
              <div className={ROW_CLASS}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
