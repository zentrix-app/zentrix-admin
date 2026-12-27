'use client';

import { useQuery } from '@tanstack/react-query';
import { hasFailed } from '@/lib/query-group';
import { adminService } from '@/lib/services/admin.service';
import { cn } from '@/lib/utils';

const LIVE_MINUTES = 30;
const LIVE_REFRESH_MS = 30_000;
// Keeps an empty minute visible as a sliver
const MIN_BAR_PCT = 4;

// Trades the backend received in the last half hour, one bar per minute; hidden on short screens
export function SidebarLive() {
  const { data, error } = useQuery({
    queryKey: ['admin', 'activity', LIVE_MINUTES],
    queryFn: () => adminService.activity(LIVE_MINUTES),
    refetchInterval: LIVE_REFRESH_MS
  });
  const buckets = data?.buckets ?? [];
  const peak = Math.max(1, ...buckets.map((b) => b.trades));
  const failed = hasFailed({ data, error });
  const perMinute = data ? (data.trades / data.window_minutes).toFixed(1) : '—';

  return (
    <div className='border-z-card-line bg-z-surface shrink-0 rounded-[14px] border p-3 [@media(max-height:720px)]:hidden'>
      <div className='flex items-center justify-between'>
        <span className='flex items-center gap-1.5 text-[11px] font-semibold'>
          <span
            aria-hidden='true'
            className={cn(
              'size-[7px] rounded-full',
              failed ? 'bg-z-muted' : 'bg-z-up shadow-[0_0_0_3px_var(--z-up-soft)]'
            )}
          />
          Trực tiếp
        </span>
        <span className='text-z-muted text-[11px]'>{LIVE_MINUTES} phút</span>
      </div>
      <div className='mt-1.5 mb-2 flex items-baseline gap-1.5' role='status' aria-live='polite'>
        <span className='num text-xl font-bold'>{data?.active_accounts ?? '—'}</span>
        <span className='text-z-muted text-[11px]'>
          {failed ? 'không đọc được số liệu' : `tài khoản có lệnh · ${perMinute} lệnh/phút`}
        </span>
      </div>
      <div aria-hidden='true' className='flex h-9 items-end gap-0.5'>
        {buckets.map((b) => (
          <span
            key={b.at}
            className='bg-z-primary flex-1 rounded-[2px] opacity-85'
            style={{ height: `${Math.max(MIN_BAR_PCT, (b.trades / peak) * 100)}%` }}
          />
        ))}
      </div>
    </div>
  );
}
