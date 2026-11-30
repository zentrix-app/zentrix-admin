import { Icons } from '@/components/icons';
import { ZCard, ZPill, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import type { TenantStatementDto } from '../../api/types';
import { EMPTY_VALUE, STATEMENT_STATUS_META } from '../../constants';
import { formatDayMonth } from '../../utils/format';
import { RepullButton } from '@/features/statements/components/repull-button';
import { ToastButton } from '../shared/toast-button';

interface StatementsCardProps {
  statements: TenantStatementDto[];
  brokerCode: string;
}

function StatementRow({ row, brokerCode }: { row: TenantStatementDto; brokerCode: string }) {
  const meta = STATEMENT_STATUS_META[row.status];
  const day = formatDayMonth(row.date);
  return (
    <tr>
      <ZTd className='num font-semibold'>{day}</ZTd>
      <ZTd>
        <ZPill tone={meta.tone} dot>
          {meta.label}
        </ZPill>
      </ZTd>
      <ZTd align='right'>{row.tradeCount ?? EMPTY_VALUE}</ZTd>
      <ZTd align='right'>
        {row.commissionUsd === undefined ? EMPTY_VALUE : formatAmount(row.commissionUsd)}
      </ZTd>
      <ZTd className='text-z-muted'>{row.note ?? EMPTY_VALUE}</ZTd>
      <ZTd align='right'>
        {meta.retryable && (
          <RepullButton size='sm' brokerCode={brokerCode} date={row.date}>
            Kéo lại
          </RepullButton>
        )}
      </ZTd>
    </tr>
  );
}

export function StatementsCard({ statements, brokerCode }: StatementsCardProps) {
  return (
    <ZCard aria-label='Sao kê gần đây'>
      <div className='flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4'>
        <div>
          <h2 className='m-0 text-[15px] font-semibold'>Sao kê gần đây</h2>
          <div className='text-z-muted mt-0.5 text-[11px]'>
            Danh sách mẫu · Kéo lại chỉ thêm dòng mới, dòng đã nhận không tính lại
          </div>
        </div>
        <div className='flex gap-2'>
          <ToastButton size='sm' message='Tải sao kê lên'>
            <Icons.upload /> Tải sao kê lên
          </ToastButton>
          <ToastButton size='sm' message='Xuất CSV sao kê'>
            <Icons.zDownload /> Xuất CSV
          </ToastButton>
        </div>
      </div>
      {statements.length === 0 ? (
        <p className='text-z-muted m-0 px-5 pt-4 pb-6 text-[13px]'>Chưa có sao kê nào.</p>
      ) : (
        <ZTable wrapperClassName='mt-3'>
          <thead>
            <tr>
              <ZTh>Ngày</ZTh>
              <ZTh>Trạng thái</ZTh>
              <ZTh align='right'>Lệnh</ZTh>
              <ZTh align='right'>Hoa hồng (USD)</ZTh>
              <ZTh>Ghi chú</ZTh>
              <ZTh align='right'>
                <span className='sr-only'>Hành động</span>
              </ZTh>
            </tr>
          </thead>
          <tbody>
            {statements.map((row) => (
              <StatementRow key={row.date} row={row} brokerCode={brokerCode} />
            ))}
          </tbody>
        </ZTable>
      )}
    </ZCard>
  );
}
