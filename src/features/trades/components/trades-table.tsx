'use client';

import { ZPill, ZTable, ZTd, ZTh, zCardHit, zText } from '@/components/zentrix/primitives';
import type { TenantDto } from '@/features/tenants/api/types';
import { TenantCell } from '@/features/tenants/components/shared/tenant-cell';
import { formatDecimal } from '@/lib/decimal';
import { formatAmount } from '@/lib/format-number';
import { formatReportTime } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import type { TradeDto } from '../api/types';
import { TRADE_STATE_META, UNKNOWN_TRADER } from '../constants';
import { tradeState } from '../lib/trade-state';

const COLUMNS = 6;
// Columns that would push the status out of a narrow card; the detail shows both
const TENANT_COLUMN = 'max-[1440px]:hidden';
const CLOSE_COLUMN = 'min-[1181px]:max-[1260px]:hidden';

interface TradesTableProps {
  rows: TradeDto[];
  tenants: Map<string, TenantDto>;
  activeId?: string;
  onActivate: (id: string) => void;
  // The next page is still on its way
  stale: boolean;
}

export function TradesTable({ rows, tenants, activeId, onActivate, stale }: TradesTableProps) {
  return (
    <ZTable cards wrapperClassName='mt-4' aria-busy={stale || undefined}>
      <thead>
        <tr>
          <ZTh>Lệnh</ZTh>
          <ZTh>Người giao dịch</ZTh>
          <ZTh className={TENANT_COLUMN}>Sàn</ZTh>
          <ZTh className={CLOSE_COLUMN}>Đóng lệnh</ZTh>
          <ZTh align='right'>Sàn trả (USD)</ZTh>
          <ZTh>Hoa hồng</ZTh>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && (
          <tr>
            <ZTd
              slot='full'
              colSpan={COLUMNS}
              className='text-z-muted py-10 text-center text-[13px]'
            >
              Không tìm thấy lệnh nào khớp bộ lọc.
            </ZTd>
          </tr>
        )}
        {rows.map((t) => {
          const active = t.id === activeId;
          const meta = TRADE_STATE_META[tradeState(t)];
          const [closeDay, closeClock] = formatReportTime(t.closeTime).split(' ');
          return (
            <tr
              key={t.id}
              onClick={() => onActivate(t.id)}
              className={cn('cursor-pointer', active && '[&>td]:bg-z-primary-softer')}
            >
              <ZTd slot='title'>
                <button
                  type='button'
                  aria-current={active ? 'true' : undefined}
                  className={cn('cursor-pointer text-left', zCardHit)}
                >
                  <span className={cn(zText.mono, 'block text-[12px] font-semibold')}>
                    {t.ticket}
                  </span>
                  <span className='text-z-muted block text-[11px]'>
                    {t.symbol} · {formatAmount(t.lots)} lot
                  </span>
                </button>
              </ZTd>
              <ZTd slot='start' className='max-w-[160px]'>
                <span className={cn('block truncate', !t.traderName && 'text-z-muted')}>
                  {t.traderName ?? UNKNOWN_TRADER}
                </span>
                <span className={cn(zText.mono, 'text-z-muted block text-[11px]')}>
                  {t.accountNumber}
                </span>
              </ZTd>
              <ZTd slot='hidden' className={TENANT_COLUMN}>
                <TenantCell code={t.tenantCode} tenant={tenants.get(t.tenantCode)} />
              </ZTd>
              <ZTd slot='full' className={cn('num text-z-text2 text-[12px]', CLOSE_COLUMN)}>
                {closeDay}{' '}
                <span className='text-z-muted text-[11px] min-[760px]:block'>{closeClock}</span>
              </ZTd>
              <ZTd slot='value' align='right' className='font-semibold'>
                {formatDecimal(t.rebateUsd)}
              </ZTd>
              <ZTd slot='end'>
                <ZPill tone={meta.tone} dot>
                  {meta.label}
                </ZPill>
              </ZTd>
            </tr>
          );
        })}
      </tbody>
    </ZTable>
  );
}
