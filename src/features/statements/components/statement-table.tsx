'use client';

import { ZPill, ZTable, ZTd, ZTh } from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import { TenantCell } from '@/features/tenants/components/shared/tenant-cell';
import { cn } from '@/lib/utils';
import { SOURCE_LABEL, STATUS_LABEL, STATUS_TONE } from '../constants';
import { formatStatementDate, formatVnDayTime } from '../lib/format';
import type { StatementRow } from '../types';

interface StatementTableProps {
  rows: StatementRow[];
  tenants: Map<string, TenantDto>;
  showTenant: boolean;
  activeId?: string;
  onActivate: (id: string) => void;
}

export function StatementTable({
  rows,
  tenants,
  showTenant,
  activeId,
  onActivate
}: StatementTableProps) {
  return (
    <ZTable cards wrapperClassName='mt-3'>
      <thead>
        <tr>
          <ZTh>Ngày</ZTh>
          {showTenant && <ZTh>Sàn</ZTh>}
          <ZTh>Trạng thái</ZTh>
          <ZTh align='right'>Dòng nhận</ZTh>
          <ZTh align='right'>Từ chối</ZTh>
          <ZTh>Nguồn</ZTh>
          <ZTh>Nhận lúc</ZTh>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && (
          <tr>
            <ZTd
              slot='full'
              colSpan={showTenant ? 7 : 6}
              className='text-z-muted py-10 text-center text-[13px]'
            >
              Chưa nhận sao kê nào.
            </ZTd>
          </tr>
        )}
        {rows.map((row) => {
          const tenant = tenants.get(row.tenantCode);
          const active = row.id === activeId;
          return (
            <tr
              key={row.id}
              onClick={() => onActivate(row.id)}
              className={cn('cursor-pointer', active && '[&>td]:bg-z-primary-softer')}
            >
              <ZTd slot='title'>
                <button
                  type='button'
                  aria-current={active ? 'true' : undefined}
                  aria-label={`Xem sao kê ${formatStatementDate(row.date)}${tenant ? ` của ${tenant.name}` : ''}`}
                  className='num cursor-pointer font-semibold'
                >
                  {formatStatementDate(row.date)}
                </button>
              </ZTd>
              {showTenant && (
                <ZTd slot='start'>
                  <TenantCell code={row.tenantCode} tenant={tenant} />
                </ZTd>
              )}
              <ZTd slot='value'>
                <ZPill tone={STATUS_TONE[row.status]} dot>
                  {STATUS_LABEL[row.status]}
                </ZPill>
              </ZTd>
              <ZTd slot='start' label='Dòng nhận' align='right' className='max-[760px]:order-1'>
                {row.linesAccepted}/{row.linesTotal}
              </ZTd>
              <ZTd
                slot='end'
                label='Từ chối'
                align='right'
                className={cn(
                  'max-[760px]:order-1',
                  row.linesRejected > 0 && 'text-z-down-text font-semibold'
                )}
              >
                {row.linesRejected}
              </ZTd>
              <ZTd slot='hidden' className='text-z-muted text-[12px]'>
                {SOURCE_LABEL[row.source]}
              </ZTd>
              <ZTd slot='end' className='text-z-muted text-[12px]'>
                {formatVnDayTime(row.receivedAt)}
              </ZTd>
            </tr>
          );
        })}
      </tbody>
    </ZTable>
  );
}
