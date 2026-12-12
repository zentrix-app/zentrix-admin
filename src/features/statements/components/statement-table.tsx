'use client';

import { ZPill, ZTable, ZTd, ZTenantMark, ZTh } from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import { formatAmount } from '@/lib/format-number';
import { cn } from '@/lib/utils';
import { SOURCE_LABEL, STATUS_LABEL, STATUS_TONE } from '../constants';
import { formatStatementDate } from '../lib/format';
import type { StatementRow } from '../types';

interface StatementTableProps {
  rows: StatementRow[];
  tenants: Map<string, TenantDto>;
  showTenant: boolean;
  activeId?: string;
  onActivate: (id: string) => void;
}

const EMPTY = '—';
const show = (value: number | undefined, format: (n: number) => string = String) =>
  value === undefined ? EMPTY : format(value);

export function StatementTable({
  rows,
  tenants,
  showTenant,
  activeId,
  onActivate
}: StatementTableProps) {
  return (
    <ZTable wrapperClassName='mt-3'>
      <thead>
        <tr>
          <ZTh>Ngày</ZTh>
          {showTenant && <ZTh>Sàn</ZTh>}
          <ZTh>Trạng thái</ZTh>
          <ZTh align='right'>Lệnh</ZTh>
          <ZTh align='right'>Thu hồi</ZTh>
          <ZTh align='right'>Hoa hồng</ZTh>
          <ZTh>Nguồn</ZTh>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && (
          <tr>
            <ZTd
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
              <ZTd>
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
                <ZTd>
                  <span className='flex items-center gap-2 text-[12px]'>
                    {tenant && <ZTenantMark initial={tenant.initial} tone={tenant.markTone} />}
                    {tenant?.name ?? row.tenantCode}
                  </span>
                </ZTd>
              )}
              <ZTd>
                <ZPill tone={STATUS_TONE[row.status]} dot>
                  {STATUS_LABEL[row.status]}
                </ZPill>
              </ZTd>
              <ZTd align='right'>{show(row.tradeCount)}</ZTd>
              <ZTd align='right'>{show(row.revokedCount)}</ZTd>
              <ZTd align='right' className='font-semibold'>
                {show(row.commissionUsd, (n) => formatAmount(n))}
              </ZTd>
              <ZTd className='text-z-muted text-[12px]'>
                {[SOURCE_LABEL[row.source], row.sourceNote].filter(Boolean).join(' · ')}
              </ZTd>
            </tr>
          );
        })}
      </tbody>
    </ZTable>
  );
}
