'use client';

import { Icons } from '@/components/icons';
import { ZButton, ZNote } from '@/components/zentrix/primitives';
import { formatVnDayTime } from '@/features/statements/lib/format';
import { useStaleQueries } from '@/hooks/use-stale-queries';

// One note for the whole page: a failed background refresh keeps the old figures, so say how old they are
export function StaleDataNote() {
  const { since, isRetrying, retry } = useStaleQueries();
  if (since === undefined) return null;
  return (
    <div className='w-full max-w-[1360px] px-7 pt-5 max-[900px]:px-4'>
      <ZNote
        role='status'
        className='border-z-down-soft bg-z-down-soft text-z-down-text items-center'
      >
        <Icons.alertCircle className='size-4 shrink-0' aria-hidden='true' />
        <span className='flex-1'>
          Chưa cập nhật được số liệu mới. Trang đang hiện một phần số liệu cũ, từ{' '}
          {formatVnDayTime(new Date(since).toISOString())}.
        </span>
        <ZButton type='button' size='sm' onClick={retry} disabled={isRetrying}>
          <Icons.refresh /> Thử lại
        </ZButton>
      </ZNote>
    </div>
  );
}
