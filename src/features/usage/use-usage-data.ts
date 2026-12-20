import * as React from 'react';
import { usePlans, useSubscriptions, useUsage } from '@/features/subscriptions/api/queries';
import { useTenants } from '@/features/tenants/api/queries';
import { ALL_TENANTS, inScope, useTenantScope } from '@/features/tenants/tenant-scope';
import { USAGE_KPI_SORT } from './constants';
import { UsageFilter, UsageKpi } from './types';
import { buildUsageRows, filterUsageRows, sortUsageRows, summarizeUsage } from './utils';

export function useUsageData() {
  const usage = useUsage();
  const subscriptions = useSubscriptions();
  const plans = usePlans();
  const tenants = useTenants();
  const { scope } = useTenantScope();
  const [filter, setFilter] = React.useState<UsageFilter>(UsageFilter.ALL);
  const [kpi, setKpi] = React.useState<UsageKpi>(UsageKpi.NEAR);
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

  const sortMetric = USAGE_KPI_SORT[kpi];
  const rows = React.useMemo(
    () => sortUsageRows(filterUsageRows(scopedRows, filter), sortMetric),
    [scopedRows, filter, sortMetric]
  );
  const summary = React.useMemo(() => summarizeUsage(scopedRows), [scopedRows]);
  const selected = scopedRows.find((r) => r.code === selectedCode) ?? null;
  const scopeLabel =
    scope === ALL_TENANTS
      ? 'Tất cả sàn'
      : (tenants.data?.find((t) => t.code === scope)?.name ?? scope);

  return {
    isLoading: usage.isLoading || subscriptions.isLoading || plans.isLoading,
    scopeLabel,
    period: scopedRows[0]
      ? { start: scopedRows[0].periodStart, end: scopedRows[0].periodEnd }
      : null,
    scopedRows,
    rows,
    summary,
    filter,
    setFilter,
    kpi,
    setKpi,
    sortMetric,
    selected,
    select: setSelectedCode
  };
}
