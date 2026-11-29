'use client';

import * as React from 'react';
import { usePlans, useSubscriptions } from '@/features/subscriptions/api/queries';
import { inScope, useTenantScope } from '@/features/tenants/tenant-scope';
import { useBillingOverview, useInvoices } from './api/queries';
import { buildBillingMetrics } from './metrics';

// Billing figures narrowed to the sidebar tenant scope; shared by billing and dashboard
export function useBillingMetrics() {
  const { scope } = useTenantScope();
  const overviewQuery = useBillingOverview();
  const invoicesQuery = useInvoices();
  const subscriptionsQuery = useSubscriptions();
  const plansQuery = usePlans();
  const { data: overview } = overviewQuery;
  const { data: invoices } = invoicesQuery;
  const { data: subscriptions } = subscriptionsQuery;
  const { data: plans } = plansQuery;

  const metrics = React.useMemo(
    () =>
      overview && invoices && subscriptions && plans
        ? buildBillingMetrics({
            overview,
            invoices,
            subscriptions,
            plans,
            isVisible: (code) => inScope(scope, code)
          })
        : undefined,
    [overview, invoices, subscriptions, plans, scope]
  );

  return {
    metrics,
    overview,
    invoices,
    subscriptions,
    plans,
    isLoading:
      overviewQuery.isLoading ||
      invoicesQuery.isLoading ||
      subscriptionsQuery.isLoading ||
      plansQuery.isLoading
  };
}
