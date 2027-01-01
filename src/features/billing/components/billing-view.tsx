'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { KpiTableSkeleton } from '@/components/layout/page-skeletons';
import { ZButton, ZCard, ZCardBody, ZGrid } from '@/components/zentrix/primitives';
import { useTenants } from '@/features/tenants/api/queries';
import type { TenantDto } from '@/features/tenants/api/types';
import { TenantsLoadNote } from '@/features/tenants/components/shared/tenants-load-note';
import { PanelError } from '@/features/tenants/components/detail/panel-error';
import { apiErrorMessage } from '@/lib/api-error';
import { formatReportDay, reportDaysAgo } from '@/lib/report-day';
import type { InvoiceDto } from '../api/types';
import type { InvoiceStatusFilter } from '../constants';
import type { InvoiceAction } from '../invoice-actions';
import { useBillingMetrics } from '../use-billing-metrics';
import { GenerateDialog } from './generate-dialog';
import { InvoiceActionDialog } from './invoice-action-dialog';
import { InvoiceSheet } from './invoice-sheet';
import { InvoicesCard } from './invoices-card';
import { RevenueSection } from './revenue-section';
import { SubscriptionPanel } from './subscription-panel';

const EMPTY_TENANTS: TenantDto[] = [];

export function BillingView({ initialStatus }: { initialStatus?: InvoiceStatusFilter }) {
  const billing = useBillingMetrics();
  const { isSuperAdmin, metrics, overview, invoices, subscriptions } = billing;
  const tenantsQuery = useTenants();
  const tenants = tenantsQuery.data ?? EMPTY_TENANTS;
  const tenantByCode = React.useMemo(() => new Map(tenants.map((t) => [t.code, t])), [tenants]);
  const tenantName = (code: string) => tenantByCode.get(code)?.name ?? code;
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

  return (
    <PageContainer
      isLoading={billing.isLoading || tenantsQuery.isLoading}
      customSkeleton={<KpiTableSkeleton />}
      pageEyebrow={`Nền tảng · số liệu đến ${formatReportDay(asOf)}`}
      pageTitle='Hoá đơn & doanh thu'
      pageHeaderAction={
        isSuperAdmin && (
          <ZButton variant='primary' onClick={() => setGenerating(true)}>
            <Icons.add aria-hidden='true' /> Tạo hoá đơn tháng
          </ZButton>
        )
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
      {metrics && overview && invoices && subscriptions && (
        <RevenueSection
          metrics={metrics}
          overview={overview}
          invoices={invoices}
          subscriptions={subscriptions}
          tenantByCode={tenantByCode}
          tenantName={tenantName}
        />
      )}
      <ZGrid className='max-[760px]:gap-3.5'>
        {!isSuperAdmin && subscriptions && (
          <SubscriptionPanel subscriptions={subscriptions} tenantByCode={tenantByCode} span={12} />
        )}
        {invoices && (
          <InvoicesCard
            key={initialStatus ?? 'all'}
            invoices={invoices}
            tenants={tenants}
            tenantByCode={tenantByCode}
            asOf={asOf}
            initialStatus={initialStatus}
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
