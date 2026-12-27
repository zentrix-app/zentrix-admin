'use client';

import { SolvencyCard } from '@/features/settlements/components/solvency-card';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { AttentionCard } from './attention-card';

// Work and money at risk; the vault covers every tenant, so it is left out when one is chosen
export function OperationsSection() {
  const { can } = useCurrentAdmin();
  const { tenant, scopeKnown } = useScopedTenant();
  return (
    <>
      {scopeKnown && <AttentionCard key={tenant?.id ?? 'all'} tenant={tenant} />}
      {scopeKnown && !tenant && can(Capability.VIEW_SOLVENCY) && <SolvencyCard />}
    </>
  );
}
