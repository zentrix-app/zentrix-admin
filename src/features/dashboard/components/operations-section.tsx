'use client';

import { VAULT_NOTICE_KEY } from '@/features/notices/api/types';
import { useSolvency } from '@/features/settlements/api/queries';
import { SolvencyCard } from '@/features/settlements/components/solvency-card';
import { vaultShortage } from '@/features/settlements/lib/money';
import { Capability } from '@/features/team/capabilities';
import { useCurrentAdmin } from '@/features/team/hooks/use-current-admin';
import { useScopedTenant } from '@/features/tenants/hooks/use-scoped-tenant';
import { AttentionCard } from './attention-card';

// Work and money at risk; the vault covers every tenant, so it is left out when one is chosen
export function OperationsSection() {
  const { can } = useCurrentAdmin();
  const { tenant, scopeKnown } = useScopedTenant();
  const showsVault = scopeKnown && !tenant && can(Capability.VIEW_SOLVENCY);
  const { data: solvency } = useSolvency(showsVault);
  // The notice only steps aside for a figure that is really on screen
  const shortageShown = showsVault && !!solvency && vaultShortage(solvency) !== undefined;
  return (
    <>
      {scopeKnown && (
        <AttentionCard
          key={tenant?.id ?? 'all'}
          tenant={tenant}
          omit={shortageShown ? VAULT_NOTICE_KEY : undefined}
        />
      )}
      {showsVault && <SolvencyCard />}
    </>
  );
}
