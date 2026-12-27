'use client';

import { ZGrid } from '@/components/zentrix/primitives';
import { ZRangeSelect, type ZRange } from '@/components/zentrix/range-select';
import type { SubscriptionDto } from '@/features/subscriptions/api/types';
import type { TenantDto } from '@/features/tenants/api/types';
import type { BillingOverviewDto } from '../api/types';
import { BILLING_RANGES, type BillingSeries } from '../kpi-series';
import type { BillingMetrics } from '../metrics';
import { BillingOverviewCard } from './billing-overview-card';
import { MrrBreakdownCard } from './mrr-breakdown-card';
import { SubscriptionPanel } from './subscription-panel';

interface RevenueSectionProps {
  metrics: BillingMetrics;
  series: BillingSeries;
  range: ZRange;
  onRangeChange: (range: ZRange) => void;
  overview: BillingOverviewDto;
  subscriptions: SubscriptionDto[];
  tenantByCode: Map<string, TenantDto>;
  tenantName: (code: string) => string;
  // The split by broker repeats the total when there is one broker
  manyTenants: boolean;
}

// Revenue figures across tenants, for super admins only
export function RevenueSection(props: RevenueSectionProps) {
  const { metrics, series, overview, subscriptions, tenantByCode, tenantName, manyTenants } = props;
  return (
    <>
      <div>
        <ZRangeSelect
          value={props.range}
          onValueChange={props.onRangeChange}
          options={BILLING_RANGES}
        />
      </div>
      <ZGrid className='max-[760px]:gap-3.5'>
        <BillingOverviewCard
          metrics={metrics}
          series={series}
          asOf={overview.asOf}
          tenantName={tenantName}
        />
        {manyTenants && <MrrBreakdownCard overview={overview} tenantByCode={tenantByCode} />}
        {subscriptions.length > 0 && (
          <SubscriptionPanel
            subscriptions={subscriptions}
            tenantByCode={tenantByCode}
            span={manyTenants ? 4 : 12}
          />
        )}
      </ZGrid>
    </>
  );
}
