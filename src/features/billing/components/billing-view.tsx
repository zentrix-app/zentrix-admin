'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ZButton, ZGrid, ZNote } from '@/components/zentrix/primitives';
import { ZRange, ZRangeSelect } from '@/components/zentrix/range-select';
import { useTenants } from '@/features/tenants/api/queries';
import type { TenantDto } from '@/features/tenants/api/types';
import { inScope, useTenantScope } from '@/features/tenants/tenant-scope';
import { InvoiceDto } from '../api/types';
import { InvoiceStatusFilter } from '../constants';
import { notifySample } from '../invoice-actions';
import { BILLING_RANGES, buildBillingSeries, lastMonths, RANGE_MONTHS } from '../kpi-series';
import { exportBillingSeries } from '../series-export';
import { useBillingMetrics } from '../use-billing-metrics';
import { formatDate } from '../utils';
import { BillingOverviewCard } from './billing-overview-card';
import { InvoiceSheet } from './invoice-sheet';
import { InvoicesCard } from './invoices-card';
import { MrrBreakdownCard } from './mrr-breakdown-card';
import { SubscriptionPanel } from './subscription-panel';

const EMPTY_TENANTS: TenantDto[] = [];

export function BillingView({ initialStatus }: { initialStatus?: InvoiceStatusFilter }) {
  const { metrics, overview, invoices, subscriptions, plans, isLoading } = useBillingMetrics();
  const tenantsQuery = useTenants();
  const tenants = tenantsQuery.data ?? EMPTY_TENANTS;
  const tenantByCode = React.useMemo(() => new Map(tenants.map((t) => [t.code, t])), [tenants]);
  const tenantName = React.useCallback(
    (code: string) => tenantByCode.get(code)?.name ?? code,
    [tenantByCode]
  );
  const [openId, setOpenId] = React.useState<string | null>(null);
  const selected = invoices?.find((i) => i.id === openId) ?? null;
  const ready = metrics && overview && invoices && subscriptions && plans;
  const { scope } = useTenantScope();
  const [range, setRange] = React.useState<ZRange>(ZRange.MONTHS_6);
  const series = React.useMemo(
    () =>
      overview && invoices && subscriptions
        ? buildBillingSeries(
            { overview, invoices, subscriptions, isVisible: (code) => inScope(scope, code) },
            lastMonths(overview.asOf, RANGE_MONTHS[range] ?? overview.months.length)
          )
        : undefined,
    [overview, invoices, subscriptions, scope, range]
  );

  return (
    <PageContainer
      isLoading={isLoading || tenantsQuery.isLoading}
      pageEyebrow={
        overview ? `Khách hàng · số liệu đến ${formatDate(overview.asOf)}` : 'Khách hàng'
      }
      pageTitle='Billing'
      pageHeaderAction={
        <ZButton variant='primary' onClick={() => notifySample('hoá đơn thủ công chưa lưu')}>
          <Icons.add aria-hidden='true' /> Tạo hoá đơn
        </ZButton>
      }
    >
      {ready && series && (
        <>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <ZRangeSelect value={range} onValueChange={setRange} options={BILLING_RANGES} />
            <ZButton size='sm' onClick={() => exportBillingSeries(series, overview.asOf)}>
              <Icons.download aria-hidden='true' /> Xuất
            </ZButton>
          </div>
          <ZNote>
            <Icons.info className='text-z-muted mt-0.5 size-4 shrink-0' aria-hidden='true' />
            Dữ liệu mẫu tính từ gói và hoa hồng đã xử lý của từng sàn; billing chưa có API nên các
            thao tác chưa được lưu.
          </ZNote>
          <ZGrid className='max-[760px]:gap-3.5'>
            <BillingOverviewCard
              metrics={metrics}
              series={series}
              asOf={overview.asOf}
              tenantName={tenantName}
            />
            <MrrBreakdownCard metrics={metrics} overview={overview} tenantByCode={tenantByCode} />
            <SubscriptionPanel
              subscriptions={subscriptions}
              plans={plans}
              tenantByCode={tenantByCode}
              paymentMethods={overview.paymentMethods}
              asOf={overview.asOf}
            />
            <InvoicesCard
              key={initialStatus ?? 'all'}
              invoices={invoices}
              tenants={tenants}
              tenantByCode={tenantByCode}
              asOf={overview.asOf}
              initialStatus={initialStatus}
              onOpen={(invoice: InvoiceDto) => setOpenId(invoice.id)}
            />
          </ZGrid>
          <InvoiceSheet
            invoice={selected}
            tenantByCode={tenantByCode}
            onClose={() => setOpenId(null)}
          />
        </>
      )}
    </PageContainer>
  );
}
