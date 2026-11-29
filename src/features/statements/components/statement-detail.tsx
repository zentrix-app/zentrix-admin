'use client';

import { toast } from 'sonner';
import { ZButton, ZCard, ZCardBody, ZKv, ZPill } from '@/components/zentrix/primitives';
import { StatementStatus } from '@/features/tenants/api/types';
import { RETRYABLE_STATUSES, SOURCE_LABEL, STATUS_LABEL, STATUS_TONE } from '../constants';
import { formatShortDate, formatStatementDate, formatVnDayTime } from '../lib/format';
import { StatementSource, type StatementRow } from '../types';
import { RejectedLines } from './rejected-lines';

const STATUS_NOTE: Partial<Record<StatementStatus, (rejected: number) => string>> = {
  [StatementStatus.PARTIAL]: (n) =>
    `Sàn sửa và gửi lại thì chỉ ${n} dòng này được thêm, các dòng đã nhận không tính lại.`,
  [StatementStatus.FAILED]: () =>
    'Cả file bị từ chối, chưa dòng nào được áp dụng. Sàn cần gửi lại bản đúng.'
};

function sourceLine(row: StatementRow): string {
  if (row.pulledAt) return `Kéo lúc ${formatVnDayTime(row.pulledAt)}`;
  return row.source === StatementSource.HOLIDAY
    ? 'Ngày nghỉ, không có lệnh'
    : SOURCE_LABEL[row.source];
}

const kvLabel = (text: string) => <span className='text-[12px]'>{text}</span>;

export function StatementDetail({ row }: { row: StatementRow }) {
  const note = STATUS_NOTE[row.status]?.(row.rejected.length);
  const shortDate = formatShortDate(row.date);
  const applied =
    row.tradeCount === undefined
      ? '—'
      : `${row.tradeCount} lệnh · ${row.revokedCount ?? 0} thu hồi`;

  // No re-pull endpoint in broker-svc yet; say so instead of pretending
  const handleRepull = () =>
    toast.info(`Bản mẫu: kéo lại sao kê ${shortDate} chưa chạy`, {
      description: 'Có thể dùng "Tải sao kê lên" với file CSV sàn gửi lại.'
    });

  return (
    <ZCard span={4} aria-label={`Sao kê ${shortDate}`} className='self-start'>
      <div className='flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4'>
        <div className='min-w-0'>
          <h2 className='m-0 text-[15px] font-semibold'>Sao kê {formatStatementDate(row.date)}</h2>
          <div className='text-z-muted text-[11px]'>{sourceLine(row)}</div>
        </div>
        <ZPill tone={STATUS_TONE[row.status]}>{STATUS_LABEL[row.status]}</ZPill>
      </div>
      <ZCardBody className='gap-3.5'>
        <div>
          <ZKv label={kvLabel('Dòng nhận')} value={row.receivedLines ?? '—'} />
          <ZKv label={kvLabel('Đã áp dụng')} value={applied} />
          <ZKv
            label={kvLabel('Tổng khớp')}
            value={
              <ZPill tone={row.totalsMatch ? 'up' : 'down'} className='h-5 text-[11px]'>
                {row.totalsMatch ? 'Khớp' : 'Lệch'}
              </ZPill>
            }
          />
        </div>
        <RejectedLines lines={row.rejected} />
        {note && <div className='text-z-muted text-[11px]'>{note}</div>}
        {RETRYABLE_STATUSES.has(row.status) && (
          <ZButton variant='primary' className='w-full' onClick={handleRepull}>
            Kéo lại {shortDate}
          </ZButton>
        )}
      </ZCardBody>
    </ZCard>
  );
}
