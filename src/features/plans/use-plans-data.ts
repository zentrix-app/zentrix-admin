import * as React from 'react';
import { usePlans, useSubscriptions } from '@/features/subscriptions/api/queries';
import { useTenants } from '@/features/tenants/api/queries';
import { queryGroup } from '@/lib/query-group';
import { buildPlanStats } from './utils';

export function usePlansData() {
  const plansQuery = usePlans();
  const subsQuery = useSubscriptions();
  const tenantsQuery = useTenants();

  const plans = plansQuery.data ?? [];
  const subscriptions = React.useMemo(() => subsQuery.data ?? [], [subsQuery.data]);
  const stats = React.useMemo(() => buildPlanStats(subscriptions), [subscriptions]);
  const totalFeesUsd = [...stats.values()].reduce((sum, s) => sum + s.feesUsd, 0);

  return {
    ...queryGroup([plansQuery, subsQuery, tenantsQuery]),
    plans,
    subscriptions,
    tenants: tenantsQuery.data ?? [],
    stats,
    totalFeesUsd
  };
}
