'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import {
  ZButton,
  ZCard,
  ZCardHeader,
  ZSegmented,
  ZTable,
  ZTh,
  zFieldClass
} from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import type { TenantDto } from '@/features/tenants/api/types';
import { ALL_TENANTS } from '@/features/tenants/tenant-scope';
import { downloadCsv } from '@/lib/csv';
import { formatLastDay, formatReportDay } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import { InvoiceLineKind, type InvoiceDto } from '../api/types';
import {
  INVOICE_CSV_HEADER,
  INVOICE_STATUS_FILTERS,
  INVOICE_STATUS_META,
  statusFilterLabel,
  type InvoiceStatusFilter
} from '../constants';
import type { InvoiceAction } from '../invoice-actions';
import { useInvoiceFilters } from '../use-invoice-filters';
import { linesTotal } from '../utils';
import { InvoiceRow } from './invoice-row';

interface InvoicesCardProps {
  invoices: InvoiceDto[];
  tenants: TenantDto[];
  tenantByCode: Map<string, TenantDto>;
  asOf: string;
  initialStatus?: InvoiceStatusFilter;
  onOpen: (invoice: InvoiceDto) => void;
  onAction?: (action: InvoiceAction, invoice: InvoiceDto) => void;
}

function exportInvoices(rows: InvoiceDto[], tenantByCode: Map<string, TenantDto>, asOf: string) {
  downloadCsv(
    `zentrix-hoa-don-${asOf}.csv`,
    INVOICE_CSV_HEADER,
    rows.map((i) => [
      i.number,
      tenantByCode.get(i.tenantCode)?.name ?? i.tenantCode,
      formatReportDay(i.periodStart),
      formatLastDay(i.periodEnd),
      linesTotal(i, InvoiceLineKind.PLAN_FEE),
      linesTotal(i, InvoiceLineKind.REVENUE_SHARE),
      i.totalUsd,
      i.paidUsd,
      INVOICE_STATUS_META[i.status].label,
      i.dueAt ? formatReportDay(i.dueAt) : ''
    ])
  );
}

export function InvoicesCard(props: InvoicesCardProps) {
  const { invoices, tenants, tenantByCode, asOf, initialStatus, onOpen, onAction } = props;
  const f = useInvoiceFilters(invoices, tenantByCode, initialStatus);
  const tenantOptions = React.useMemo(
    () => [
      { value: ALL_TENANTS, label: 'Tất cả sàn' },
      ...tenants.map((t) => ({ value: t.code, label: t.name }))
    ],
    [tenants]
  );
  const statusOptions = INVOICE_STATUS_FILTERS.map((s) => ({
    value: s,
    label: (
      <>
        {statusFilterLabel(s)} <span className='text-z-muted num'>{f.counts.get(s) ?? 0}</span>
      </>
    )
  }));

  return (
    <ZCard span={12} aria-label='Hoá đơn'>
      <ZCardHeader
        title='Hoá đơn'
        action={
          <ZButton
            size='sm'
            onClick={() => exportInvoices(f.visible, tenantByCode, asOf)}
            disabled={!f.visible.length}
          >
            <Icons.download aria-hidden='true' /> Xuất CSV
          </ZButton>
        }
      />
      <div className='flex flex-wrap items-center gap-2.5 px-6 pt-4 max-[760px]:px-4'>
        <div className='max-w-full overflow-x-auto'>
          <ZSegmented
            ariaLabel='Lọc theo trạng thái'
            value={f.status}
            onValueChange={f.setStatus}
            options={statusOptions}
          />
        </div>
        <div className='relative min-w-[200px] flex-1'>
          <Icons.search
            aria-hidden='true'
            className='text-z-muted pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2'
          />
          <input
            type='search'
            value={f.query}
            onChange={(e) => f.setQuery(e.target.value)}
            placeholder='Tìm số hoá đơn hoặc sàn'
            aria-label='Tìm hoá đơn'
            className={cn(zFieldClass, 'h-8 pl-9 text-[13px]')}
          />
        </div>
        <ZSelect
          size='sm'
          value={f.scope}
          onValueChange={f.setScope}
          options={tenantOptions}
          ariaLabel='Phạm vi sàn'
          className='w-[200px] max-[760px]:w-full'
        />
      </div>
      <ZTable cards wrapperClassName='mt-3'>
        <thead>
          <tr>
            <ZTh>Số hoá đơn</ZTh>
            <ZTh>Sàn</ZTh>
            <ZTh>Kỳ</ZTh>
            <ZTh align='right'>Số tiền (USD)</ZTh>
            <ZTh>Trạng thái</ZTh>
            <ZTh>Hạn thanh toán</ZTh>
            <ZTh align='right'>
              <span className='sr-only'>Thao tác</span>
            </ZTh>
          </tr>
        </thead>
        <tbody>
          {f.visible.map((invoice) => (
            <InvoiceRow
              key={invoice.id}
              invoice={invoice}
              tenant={tenantByCode.get(invoice.tenantCode)}
              asOf={asOf}
              onOpen={onOpen}
              onAction={onAction}
            />
          ))}
        </tbody>
      </ZTable>
      {!f.visible.length && (
        <p className='text-z-muted px-6 py-8 text-center text-[13px]'>
          {invoices.length
            ? 'Không có hoá đơn phù hợp bộ lọc.'
            : 'Chưa có hoá đơn nào. Hoá đơn được tạo theo tháng, sau khi tháng đó kết thúc.'}
        </p>
      )}
    </ZCard>
  );
}
