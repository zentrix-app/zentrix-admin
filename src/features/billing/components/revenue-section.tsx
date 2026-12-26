'use client';

import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZButton, ZGrid } from '@/components/zentrix/primitives';
import { ZRange, ZRangeSelect } from '@/components/zentrix/range-select';
import type { SubscriptionDto } from '@/features/subscriptions/api/types';
import type { TenantDto } from '@/features/tenants/api/types';
import { inScope, useTenantScope } from '@/features/tenants/tenant-scope';
import type { BillingOverviewDto, InvoiceDto } from '../api/types';
import { BILLING_RANGES, buildBillingSeries, RANGE_MONTHS } from '../kpi-series';
import type { BillingMetrics } from '../metrics';
import { exportBillingSeries } from '../series-export';
import { BillingOverviewCard } from './billing-overview-card';
import { MrrBreakdownCard } from './mrr-breakdown-card';
import { SubscriptionPanel } from './subscription-panel';

interface RevenueSectionProps {
  metrics: BillingMetrics;
  overview: BillingOverviewDto;
  invoices: InvoiceDto[];
  subscriptions: SubscriptionDto[];
  tenantByCode: Map<string, TenantDto>;
  tenantName: (code: string) => string;
}

// Revenue figures across tenants, for super admins only
export function RevenueSection(props: RevenueSectionProps) {
  const { metrics, overview, invoices, subscriptions, tenantByCode, tenantName } = props;
  const { scope } = useTenantScope();
  const [range, setRange] = React.useState<ZRange>(ZRange.MONTHS_6);
  const series = React.useMemo(
    () =>
      buildBillingSeries(
        { overview, invoices, isVisible: (code) => inScope(scope, code) },
        overview.months.slice(-(RANGE_MONTHS[range] ?? overview.months.length))
      ),
    [overview, invoices, scope, range]
  );

  return (
    <>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <ZRangeSelect value={range} onValueChange={setRange} options={BILLING_RANGES} />
        <ZButton size='sm' onClick={() => exportBillingSeries(series, overview.asOf)}>
          <Icons.download aria-hidden='true' /> Xuất
        </ZButton>
      </div>
      <ZGrid className='max-[760px]:gap-3.5'>
        <BillingOverviewCard
          metrics={metrics}
          series={series}
          asOf={overview.asOf}
          tenantName={tenantName}
        />
        <MrrBreakdownCard overview={overview} tenantByCode={tenantByCode} />
        <SubscriptionPanel subscriptions={subscriptions} tenantByCode={tenantByCode} span={4} />
      </ZGrid>
    </>
  );
}
