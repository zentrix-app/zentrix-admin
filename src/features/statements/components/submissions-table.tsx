import { ZButton, ZPill, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { formatDecimal } from '@/lib/decimal';
import { SUBMISSION_STATUS_META } from '../constants';
import { formatStatementDate, formatVnDayTime } from '../lib/format';
import type { StatementSubmission } from '../types';

interface SubmissionsTableProps {
  rows: StatementSubmission[];
  tenantName: (id: string) => string;
  showTenant: boolean;
  onApprove?: (row: StatementSubmission) => void;
  onReject?: (row: StatementSubmission) => void;
}

export function SubmissionsTable(props: SubmissionsTableProps) {
  const { rows, tenantName, showTenant, onApprove, onReject } = props;
  return (
    <ZTable wrapperClassName='mt-3 pb-2'>
      <thead>
        <tr>
          <ZTh>Ngày sao kê</ZTh>
          {showTenant && <ZTh className='max-[760px]:hidden'>Sàn</ZTh>}
          <ZTh align='right' className='max-[760px]:hidden'>
            Lệnh
          </ZTh>
          <ZTh align='right' className='max-[760px]:hidden'>
            Sàn trả cho lệnh (USD)
          </ZTh>
          <ZTh align='right' className='max-[760px]:hidden'>
            Thu hồi (USD)
          </ZTh>
          <ZTh className='max-[760px]:hidden'>Người gửi</ZTh>
          {onApprove ? (
            <ZTh align='right'>
              <span className='sr-only'>Thao tác</span>
            </ZTh>
          ) : (
            <ZTh>Kết quả</ZTh>
          )}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const meta = SUBMISSION_STATUS_META[row.status];
          return (
            <tr key={row.id}>
              <ZTd>
                <span className='num block font-semibold'>{formatStatementDate(row.date)}</span>
                <span
                  className='text-z-muted block max-w-[200px] truncate max-[760px]:max-w-[160px] text-[11px]'
                  title={row.fileName}
                >
                  {row.fileName}
                </span>
                {/* Phones have no room for these columns */}
                <span className='text-z-muted hidden text-[11px] max-[760px]:block'>
                  {showTenant ? tenantName(row.tenantId) : row.submittedBy}
                </span>
                <span className='text-z-muted hidden text-[11px] max-[760px]:block'>
                  {row.tradeCount} lệnh · {formatDecimal(row.rebateUsd)} USD
                </span>
              </ZTd>
              {showTenant && (
                <ZTd className='text-[12px] max-[760px]:hidden'>{tenantName(row.tenantId)}</ZTd>
              )}
              <ZTd align='right' className='max-[760px]:hidden'>
                {row.tradeCount}
              </ZTd>
              <ZTd align='right' className='max-[760px]:hidden'>
                {formatDecimal(row.rebateUsd)}
              </ZTd>
              <ZTd align='right' className='max-[760px]:hidden'>
                {formatDecimal(row.clawbackUsd)}
                <span className='text-z-muted block text-[11px]'>{row.clawbackCount} khoản</span>
              </ZTd>
              <ZTd className='text-[12px] max-[760px]:hidden'>
                <span className='block'>{row.submittedBy || '—'}</span>
                <span className='text-z-muted text-[11px]'>{formatVnDayTime(row.createdAt)}</span>
              </ZTd>
              {onApprove ? (
                <ZTd align='right'>
                  <span className='flex justify-end gap-2 max-[760px]:flex-col'>
                    <ZButton size='sm' variant='primary' onClick={() => onApprove(row)}>
                      Duyệt
                    </ZButton>
                    <ZButton size='sm' onClick={() => onReject?.(row)}>
                      Từ chối
                    </ZButton>
                  </span>
                </ZTd>
              ) : (
                <ZTd className='max-w-[280px] min-w-[120px] whitespace-normal'>
                  <ZPill tone={meta.tone} dot>
                    {meta.label}
                  </ZPill>
                  {row.rejectReason && (
                    <span className='text-z-muted mt-1 block text-[11px] break-words'>
                      {row.rejectReason}
                    </span>
                  )}
                </ZTd>
              )}
            </tr>
          );
        })}
      </tbody>
    </ZTable>
  );
}
