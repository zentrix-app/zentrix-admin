'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { ZButton, ZCard, ZCardBody, ZGrid } from '@/components/zentrix/primitives';
import { isLive } from '@/features/subscriptions/schema';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { PanelError } from '@/features/tenants/components/detail/panel-error';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { apiErrorMessage } from '@/lib/api-error';
import { reportDaysAgo } from '@/lib/report-day';
import type { InvoiceDto } from '../api/types';
import type { InvoiceStatusFilter } from '../constants';
import type { InvoiceAction } from '../invoice-actions';
import { exportInvoices } from '../invoices-export';
import { hasRevenue } from '../metrics';
import { exportBillingSeries } from '../series-export';
import { useBillingMetrics } from '../use-billing-metrics';
import { useInvoiceFilters } from '../use-invoice-filters';
import { useRevenueSeries } from '../use-revenue-series';
import { BillingEmpty } from './billing-empty';
import { BillingExport } from './billing-export';
import { GenerateDialog } from './generate-dialog';
import { InvoiceActionDialog } from './invoice-action-dialog';
import { InvoiceSheet } from './invoice-sheet';
import { InvoicesCard } from './invoices-card';
import { RevenueSection } from './revenue-section';
import { SubscriptionPanel } from './subscription-panel';

const NO_INVOICES: InvoiceDto[] = [];

export function BillingView({ initialStatus }: { initialStatus?: InvoiceStatusFilter }) {
  const billing = useBillingMetrics();
  const { isSuperAdmin, metrics, overview, invoices, subscriptions } = billing;
  const {
    tenantsQuery,
    tenants,
    byCode: tenantByCode,
    tenantName,
    manyTenants
  } = useScopedTenant();
  const filters = useInvoiceFilters(invoices ?? NO_INVOICES, tenantByCode, initialStatus);
  const { range, setRange, series } = useRevenueSeries(overview, invoices);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [generating, setGenerating] = React.useState(false);
  const [pending, setPending] = React.useState<{
    action: InvoiceAction;
    invoice: InvoiceDto;
  } | null>(null);
  const onAction = isSuperAdmin
    ? (action: InvoiceAction, invoice: InvoiceDto) => setPending({ action, invoice })
    : undefined;
  const asOf = overview?.asOf ?? reportDaysAgo(0);
  const revenue = metrics && series && hasRevenue(metrics) ? { metrics, series } : undefined;
  // Without an error only: a figure that did not load is not a zero
  const isEmpty = !billing.error && !revenue && invoices?.length === 0;

  return (
    <PageContainer
      isLoading={billing.isLoading || tenantsQuery.isLoading}
      pageTitle='Hoá đơn & doanh thu'
      pageHeaderAction={
        <>
          <BillingExport
            onInvoices={
              filters.visible.length
                ? () => exportInvoices(filters.visible, tenantByCode, asOf)
                : undefined
            }
            onRevenue={revenue && (() => exportBillingSeries(revenue.series, asOf))}
          />
          {isSuperAdmin && (
            <ZButton variant='primary' onClick={() => setGenerating(true)}>
              <Icons.add aria-hidden='true' /> Tạo hoá đơn tháng
            </ZButton>
          )}
        </>
      }
    >
      <TenantsLoadNote query={tenantsQuery} />
      {!!billing.error && (
        <ZCard>
          <ZCardBody>
            <PanelError
              title='Không tải được số liệu thu phí'
              detail={apiErrorMessage(billing.error, 'Có lỗi khi tải dữ liệu')}
              onRetry={() => void billing.refetch()}
              retrying={billing.isFetching}
            />
          </ZCardBody>
        </ZCard>
      )}
      {isEmpty && <BillingEmpty hasPlan={!!subscriptions?.some(isLive)} canEdit={isSuperAdmin} />}
      {revenue && overview && subscriptions && (
        <RevenueSection
          {...revenue}
          range={range}
          onRangeChange={setRange}
          overview={overview}
          subscriptions={subscriptions}
          tenantByCode={tenantByCode}
          tenantName={tenantName}
          manyTenants={manyTenants}
        />
      )}
      <ZGrid className='max-[760px]:gap-3.5'>
        {!revenue && !!subscriptions?.length && (
          <SubscriptionPanel subscriptions={subscriptions} tenantByCode={tenantByCode} span={12} />
        )}
        {invoices && !isEmpty && (
          <InvoicesCard
            invoices={invoices}
            filters={filters}
            tenants={tenants}
            tenantByCode={tenantByCode}
            manyTenants={manyTenants}
            asOf={asOf}
            onOpen={(invoice) => setOpenId(invoice.id)}
            onAction={onAction}
          />
        )}
      </ZGrid>
      <InvoiceSheet
        invoice={invoices?.find((i) => i.id === openId) ?? null}
        tenantByCode={tenantByCode}
        onClose={() => setOpenId(null)}
        onAction={onAction}
      />
      {generating && (
        <GenerateDialog tenantName={tenantName} onClose={() => setGenerating(false)} />
      )}
      {pending && (
        <InvoiceActionDialog
          {...pending}
          billingEmail={tenantByCode.get(pending.invoice.tenantCode)?.billingEmail}
          onClose={() => setPending(null)}
        />
      )}
    </PageContainer>
  );
}
