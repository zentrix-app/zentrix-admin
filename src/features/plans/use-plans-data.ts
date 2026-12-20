import * as React from 'react';
import { usePlans, useSubscriptions } from '@/features/subscriptions/api/queries';
import type { PlanDto } from '@/features/subscriptions/api/types';
import { useTenants } from '@/features/tenants/api/queries';
import type { TenantDto } from '@/features/tenants/api/types';
import { buildPlanStats } from './utils';

export function usePlansData() {
  const plansQuery = usePlans();
  const subsQuery = useSubscriptions();
  const tenantsQuery = useTenants();

  const plans = React.useMemo(() => plansQuery.data ?? [], [plansQuery.data]);
  const subscriptions = React.useMemo(() => subsQuery.data ?? [], [subsQuery.data]);

  const stats = React.useMemo(() => buildPlanStats(plans, subscriptions), [plans, subscriptions]);
  const planById = React.useMemo(
    () => new Map<string, PlanDto>(plans.map((p) => [p.id, p])),
    [plans]
  );
  const tenantByCode = React.useMemo(
    () => new Map<string, TenantDto>((tenantsQuery.data ?? []).map((t) => [t.code, t])),
    [tenantsQuery.data]
  );
  const totalMrrUsd = React.useMemo(
    () => [...stats.values()].reduce((sum, s) => sum + s.mrrUsd, 0),
    [stats]
  );

  return {
    isLoading: plansQuery.isLoading || subsQuery.isLoading,
    plans,
    subscriptions,
    stats,
    planById,
    tenantByCode,
    totalMrrUsd
  };
}
