'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import {
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZSegmented,
  ZTable,
  ZTh,
  zFieldClass
} from '@/components/zentrix/primitives';
import { ZSelect } from '@/components/zentrix/z-select';
import type { TenantDto } from '@/features/tenants/api/types';
import { ALL_TENANTS } from '@/features/tenants/tenant-scope';
import { cn } from '@/lib/utils';
import type { InvoiceDto } from '../api/types';
import { INVOICE_STATUS_FILTERS, statusFilterLabel } from '../constants';
import type { InvoiceAction } from '../invoice-actions';
import type { InvoiceFilters } from '../use-invoice-filters';
import { InvoiceRow } from './invoice-row';

interface InvoicesCardProps {
  invoices: InvoiceDto[];
  filters: InvoiceFilters;
  tenants: TenantDto[];
  tenantByCode: Map<string, TenantDto>;
  manyTenants: boolean;
  asOf: string;
  onOpen: (invoice: InvoiceDto) => void;
  onAction?: (action: InvoiceAction, invoice: InvoiceDto) => void;
}

export function InvoicesCard(props: InvoicesCardProps) {
  const { invoices, filters: f, tenants, tenantByCode, manyTenants } = props;
  const { asOf, onOpen, onAction } = props;
  const tenantOptions = React.useMemo(
    () => [
      { value: ALL_TENANTS, label: 'Tất cả sàn' },
      ...tenants.map((t) => ({ value: t.code, label: t.name }))
    ],
    [tenants]
  );
  const statusOptions = INVOICE_STATUS_FILTERS.map((s) => ({
    value: s,
    label: statusFilterLabel(s),
    count: f.counts.get(s) ?? 0
  }));

  if (!invoices.length) {
    return (
      <ZCard span={12} aria-label='Hoá đơn'>
        <ZCardHeader title='Hoá đơn' />
        <ZCardBody className='text-z-muted text-[13px]'>
          Chưa có hoá đơn nào. Hoá đơn được tạo theo tháng, sau khi tháng đó kết thúc.
        </ZCardBody>
      </ZCard>
    );
  }

  return (
    <ZCard span={12} aria-label='Hoá đơn'>
      <ZCardHeader title='Hoá đơn' />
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
        {tenants.length > 1 && (
          <ZSelect
            size='sm'
            value={f.scope}
            onValueChange={f.setScope}
            options={tenantOptions}
            ariaLabel='Phạm vi sàn'
            className='w-[200px] max-[760px]:w-full'
          />
        )}
      </div>
      <ZTable cards wrapperClassName='mt-3'>
        <thead>
          <tr>
            <ZTh>Số hoá đơn</ZTh>
            {manyTenants && <ZTh>Sàn</ZTh>}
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
              showTenant={manyTenants}
              asOf={asOf}
              onOpen={onOpen}
              onAction={onAction}
            />
          ))}
        </tbody>
      </ZTable>
      {!f.visible.length && (
        <p className='text-z-muted px-6 py-8 text-center text-[13px]'>
          Không có hoá đơn phù hợp bộ lọc.
        </p>
      )}
    </ZCard>
  );
}
