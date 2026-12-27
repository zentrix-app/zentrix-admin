'use client';

import Link from 'next/link';
import { ZDetailActions, ZDetailClose } from '@/components/zentrix/detail-pane';
import { ZButton, ZCard, ZCardBody, ZKv, ZPill } from '@/components/zentrix/primitives';
import { statementFailuresHref } from '@/features/ingest/constants';
import { useTenantScope } from '@/features/tenants/tenant-scope';
import { StatementStatus } from '@/features/tenants/api/types';
import { RETRYABLE_STATUSES, SOURCE_LABEL, STATUS_LABEL, STATUS_TONE } from '../constants';
import { formatShortDate, formatStatementDate, formatVnDayTime } from '../lib/format';
import type { StatementRow } from '../types';
import { RejectedLines } from './rejected-lines';
import { RepullButton } from './repull-button';

const STATUS_NOTE: Partial<Record<StatementStatus, (rejected: number) => string>> = {
  [StatementStatus.PARTIAL]: (n) =>
    `Sàn sửa và gửi lại thì chỉ ${n} dòng này được thêm, các dòng đã nhận không tính lại.`,
  [StatementStatus.FAILED]: () =>
    'Cả file bị từ chối, chưa dòng nào được áp dụng. Sàn cần gửi lại bản đúng.'
};

const sourceLine = (row: StatementRow): string =>
  `${SOURCE_LABEL[row.source]} · nhận lúc ${formatVnDayTime(row.receivedAt)}`;

const kvLabel = (text: string) => <span className='text-[12px]'>{text}</span>;

interface StatementDetailProps {
  row: StatementRow;
  brokerCode: string;
  onClose: () => void;
}

export function StatementDetail({ row, brokerCode, onClose }: StatementDetailProps) {
  const { setScope } = useTenantScope();
  const note = STATUS_NOTE[row.status]?.(row.linesRejected);
  const shortDate = formatShortDate(row.date);

  return (
    <ZCard span={4} aria-label={`Sao kê ${shortDate}`} className='self-start'>
      <div className='flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4'>
        <div className='min-w-0'>
          <h2 className='m-0 text-[15px] font-semibold'>Sao kê {formatStatementDate(row.date)}</h2>
          <div className='text-z-muted text-[11px]'>{sourceLine(row)}</div>
        </div>
        <span className='flex items-center gap-2'>
          <ZPill tone={STATUS_TONE[row.status]}>{STATUS_LABEL[row.status]}</ZPill>
          <ZDetailClose onClose={onClose} />
        </span>
      </div>
      <ZCardBody className='gap-3.5'>
        <div>
          <ZKv label={kvLabel('Tổng dòng')} value={row.linesTotal} />
          <ZKv label={kvLabel('Đã áp dụng')} value={row.linesAccepted} />
        </div>
        <RejectedLines count={row.linesRejected} error={row.error} />
        {note && <div className='text-z-muted text-[11px]'>{note}</div>}
        <ZDetailActions>
          {row.linesRejected > 0 && (
            <ZButton asChild className='w-full'>
              <Link href={statementFailuresHref(row.date)} onClick={() => setScope(row.tenantCode)}>
                Xem từng dòng bị từ chối
              </Link>
            </ZButton>
          )}
          {RETRYABLE_STATUSES.has(row.status) && (
            <RepullButton
              brokerCode={brokerCode}
              date={row.date}
              variant='primary'
              className='w-full'
            >
              Kéo lại {shortDate}
            </RepullButton>
          )}
        </ZDetailActions>
      </ZCardBody>
    </ZCard>
  );
}
