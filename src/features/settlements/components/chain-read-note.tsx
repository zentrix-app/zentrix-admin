'use client';

import { Icons } from '@/components/icons';
import { ZNote } from '@/components/zentrix/primitives';
import { useNow } from '@/hooks/use-now';
import { timeAgo } from '@/lib/relative-time';
import type { TreasuryDto } from '../api/types';
import { CHAIN_LATE_MINUTES, isChainLate } from '../lib/chain';

// undefined when the chain was read a moment ago
function lateText(treasury: TreasuryDto | undefined, now: number): string | undefined {
  if (!treasury) return 'Máy chủ không còn địa chỉ ví nhận, nên khoản mới không được đọc.';
  if (!isChainLate(treasury.checkedAt, now)) return undefined;
  return treasury.checkedAt
    ? `Đã hơn ${CHAIN_LATE_MINUTES} phút chưa đọc được blockchain, lần cuối ${timeAgo(treasury.checkedAt, now)}. Khoản mới có thể chưa hiện.`
    : 'Hệ thống chưa đọc được blockchain lần nào. Khoản mới có thể chưa hiện.';
}

// When the chain was last read; loud once new transfers may be missing
export function ChainReadNote({ treasury }: { treasury?: TreasuryDto }) {
  const now = useNow().getTime();
  const late = lateText(treasury, now);
  if (!late) {
    return (
      <p className='text-z-muted m-0 text-[12px]'>
        Đọc blockchain lần cuối: {treasury?.checkedAt && timeAgo(treasury.checkedAt, now)}
      </p>
    );
  }
  return (
    <ZNote
      role='alert'
      className='border-z-warn-soft bg-z-warn-soft text-z-warn-text font-semibold'
    >
      <Icons.alertCircle className='size-4 shrink-0' aria-hidden='true' />
      {late}
    </ZNote>
  );
}
