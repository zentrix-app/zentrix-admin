import {
  ZCard,
  ZCardBody,
  ZPill,
  ZTable,
  ZTd,
  ZTenantMark,
  ZTh
} from '@/components/zentrix/primitives';
import { STATUS_LABEL, STATUS_TONE } from '@/features/statements/constants';
import { StatementStatus, type TenantDto } from '@/features/tenants/api/types';
import { cn } from '@/lib/utils';
import type { ReconciliationDto } from '../api/types';
import { comparisonRows, differenceGroups, type ComparisonRow } from '../lib/comparison';
import { DifferenceTable } from './difference-table';

function verdictOf(row: ReconciliationDto): { tone: 'up' | 'down' | 'warn'; label: string } {
  if (row.ok) return { tone: 'up', label: 'Khớp' };
  if (row.differenceCount) return { tone: 'down', label: `${row.differenceCount} dòng lệch` };
  // Nothing differs, yet part of the statement never went through
  return { tone: 'warn', label: 'Chưa kết luận được' };
}

function Totals({ rows }: { rows: ComparisonRow[] }) {
  return (
    <ZTable wrapperClassName='mt-3'>
      <thead>
        <tr>
          <ZTh className='min-[760px]:w-1/2'>
            <span className='sr-only'>Chỉ số</span>
          </ZTh>
          <ZTh align='right' className='min-[760px]:w-1/4'>
            Sao kê
          </ZTh>
          <ZTh align='right'>Đã ghi nhận</ZTh>
        </tr>
      </thead>
      <tbody>
        {rows.map((m) => (
          <tr key={m.label}>
            <ZTd className='text-z-muted py-2.5 text-[12px] whitespace-normal'>{m.label}</ZTd>
            <ZTd align='right' className='py-2.5'>
              {m.sent ?? '—'}
            </ZTd>
            <ZTd
              align='right'
              className={cn('py-2.5', m.differs && 'text-z-down-text font-semibold')}
            >
              {m.recorded}
            </ZTd>
          </tr>
        ))}
      </tbody>
    </ZTable>
  );
}

const statementNote = (status?: StatementStatus): string => {
  if (!status) return 'Sàn chưa gửi sao kê của ngày này, nên chưa đối chiếu được.';
  if (status === StatementStatus.PROCESSED)
    return 'Mọi dòng trong sao kê đều đã được ghi nhận đúng.';
  return 'Các dòng đã nhận đều khớp, nhưng sao kê chưa được xử lý hết. Hãy xem Dữ liệu lỗi.';
};

interface ReconciliationCardProps {
  row: ReconciliationDto;
  tenant?: TenantDto;
}

export function ReconciliationCard({ row, tenant }: ReconciliationCardProps) {
  const name = tenant?.name ?? row.tenantCode;
  const verdict = verdictOf(row);
  const status = row.statementStatus;
  const totals = comparisonRows(row);
  return (
    <ZCard aria-label={`Đối chiếu ${name}`} className='overflow-hidden'>
      <div className='flex flex-wrap items-center justify-between gap-3 px-6 pt-5 max-[760px]:px-4 max-[760px]:pt-4'>
        <h2 className='m-0 flex min-w-0 items-center gap-2.5 text-[15px] font-semibold'>
          {tenant && <ZTenantMark initial={tenant.initial} tone={tenant.markTone} />}
          {name}
        </h2>
        <span className='flex flex-wrap gap-1.5'>
          <ZPill tone={status ? STATUS_TONE[status] : 'neu'}>
            {status ? `Sao kê: ${STATUS_LABEL[status].toLowerCase()}` : 'Chưa có sao kê'}
          </ZPill>
          <ZPill tone={verdict.tone} dot>
            {verdict.label}
          </ZPill>
        </span>
      </div>
      {totals.length > 0 && <Totals rows={totals} />}
      {row.differenceCount === 0 ? (
        <ZCardBody className='text-z-muted flex-none text-[12px]'>
          {statementNote(status)}
        </ZCardBody>
      ) : (
        <DifferenceTable groups={differenceGroups(row)} />
      )}
    </ZCard>
  );
}
