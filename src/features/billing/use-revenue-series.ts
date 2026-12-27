'use client';

import * as React from 'react';
import { ZRange } from '@/components/zentrix/range-select';
import { inScope, useTenantScope } from '@/features/tenants/tenant-scope';
import type { BillingOverviewDto, InvoiceDto } from './api/types';
import { buildBillingSeries, RANGE_MONTHS } from './kpi-series';

// Monthly revenue figures of the chosen range, shared by the chart and the export
export function useRevenueSeries(overview?: BillingOverviewDto, invoices?: InvoiceDto[]) {
  const { scope } = useTenantScope();
  const [range, setRange] = React.useState<ZRange>(ZRange.MONTHS_6);
  const series = React.useMemo(
    () =>
      overview && invoices
        ? buildBillingSeries(
            { overview, invoices, isVisible: (code) => inScope(scope, code) },
            overview.months.slice(-(RANGE_MONTHS[range] ?? overview.months.length))
          )
        : undefined,
    [overview, invoices, scope, range]
  );
  return { range, setRange, series };
}
