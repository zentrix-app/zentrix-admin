'use client';

import * as React from 'react';
import { useSubscriptions } from '@/features/subscriptions/api/queries';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { inScope, useTenantScope } from '@/features/tenants/tenant-scope';
import { queryGroup } from '@/lib/query-group';
import { useBillingOverview, useInvoices } from './api/queries';
import { buildBillingMetrics } from './metrics';

// Billing data narrowed to the sidebar tenant scope; revenue figures only exist for super admins
export function useBillingMetrics() {
  const role = useCurrentAdmin();
  const { isSuperAdmin } = role;
  const { scope } = useTenantScope();
  const overviewQuery = useBillingOverview(isSuperAdmin);
  const invoicesQuery = useInvoices();
  const subscriptionsQuery = useSubscriptions();
  const { data: overview } = overviewQuery;
  const { data: invoices } = invoicesQuery;
  const { data: subscriptions } = subscriptionsQuery;
  // A failed role lookup hides the revenue figures, so it counts as a failure too
  const group = queryGroup([
    { ...role, data: role.admin },
    invoicesQuery,
    subscriptionsQuery,
    ...(isSuperAdmin ? [overviewQuery] : [])
  ]);

  const metrics = React.useMemo(
    () =>
      overview && invoices && subscriptions
        ? buildBillingMetrics({
            overview,
            invoices,
            subscriptions,
            isVisible: (code) => inScope(scope, code)
          })
        : undefined,
    [overview, invoices, subscriptions, scope]
  );

  return {
    isSuperAdmin,
    metrics,
    overview,
    invoices,
    subscriptions,
    ...group
  };
}
