'use client';

import * as React from 'react';
import { useTenants } from '../api/queries';
import type { TenantDto } from '../api/types';
import { ALL_TENANTS, useTenantScope } from '../tenant-scope';

const NO_TENANTS: TenantDto[] = [];

// The sidebar scope as the tenant id that server-filtered lists take
export function useScopedTenant() {
  const { scope } = useTenantScope();
  const tenantsQuery = useTenants();
  const tenants = tenantsQuery.data ?? NO_TENANTS;
  const byCode = React.useMemo(() => new Map(tenants.map((t) => [t.code, t])), [tenants]);
  const tenant = scope === ALL_TENANTS ? undefined : byCode.get(scope);
  return {
    scope,
    tenantsQuery,
    tenants,
    byCode,
    tenant,
    // The code stands in until the tenant list is loaded
    tenantName: (code: string) => byCode.get(code)?.name ?? code,
    // A tenant column says nothing for one tenant; while the list is unknown it stays
    manyTenants: scope === ALL_TENANTS && tenants.length !== 1,
    // Without its id the chosen tenant would silently turn into every tenant
    scopeKnown: scope === ALL_TENANTS || !!tenant
  };
}
