import * as React from 'react';
import { usePlans, useSubscriptions, useUsage } from '@/features/subscriptions/api/queries';
import type { UsageMetric } from '@/features/subscriptions/api/types';
import { useTenants } from '@/features/tenants/api/queries';
import { inScope, useTenantScope } from '@/features/tenants/tenant-scope';
import { queryGroup } from '@/lib/query-group';
import { reportMonth, shiftMonth } from '@/lib/report-day';
import { USAGE_FILTER_LABEL, USAGE_MONTHS } from './constants';
import { UsageFilter } from './types';
import { buildUsageRows, filterUsageRows, sortUsageRows } from './utils';

export function useUsageData() {
  const currentMonth = reportMonth();
  const [month, setMonth] = React.useState(currentMonth);
  const usage = useUsage(month);
  const subscriptions = useSubscriptions();
  const plans = usePlans();
  const tenants = useTenants();
  const { scope } = useTenantScope();
  const [filter, setFilter] = React.useState<UsageFilter>(UsageFilter.ALL);
  // Null puts the worst level first
  const [sortBy, setSortBy] = React.useState<UsageMetric | null>(null);
  const [selectedCode, setSelectedCode] = React.useState<string | null>(null);

  const scopedRows = React.useMemo(() => {
    const rows = buildUsageRows({
      usage: usage.data ?? [],
      subscriptions: subscriptions.data ?? [],
      plans: plans.data ?? [],
      tenants: tenants.data ?? []
    });
    return rows.filter((r) => inScope(scope, r.code));
  }, [usage.data, subscriptions.data, plans.data, tenants.data, scope]);

  const rows = React.useMemo(
    () => sortUsageRows(filterUsageRows(scopedRows, filter), sortBy),
    [scopedRows, filter, sortBy]
  );
  const filterOptions = Object.values(UsageFilter).map((f) => ({
    value: f,
    label: USAGE_FILTER_LABEL[f],
    count: filterUsageRows(scopedRows, f).length
  }));
  const selected = scopedRows.find((r) => r.code === selectedCode) ?? null;

  return {
    ...queryGroup([usage, subscriptions, plans, tenants]),
    month,
    setMonth,
    months: Array.from({ length: USAGE_MONTHS }, (_, i) => shiftMonth(currentMonth, -i)),
    rows,
    filter,
    setFilter,
    filterOptions,
    sortBy,
    setSortBy,
    selected,
    select: setSelectedCode
  };
}
