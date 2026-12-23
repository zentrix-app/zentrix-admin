'use client';

import * as React from 'react';
import { useTenants } from '@/features/tenants/api/queries';

// Tenant UUID or code -> display name lookup
export function useTenantNames(): Map<string, string> {
  const { data: tenants = [] } = useTenants();
  return React.useMemo(
    () =>
      new Map(
        tenants.flatMap((t): [string, string][] => [
          [t.id, t.name],
          [t.code, t.name]
        ])
      ),
    [tenants]
  );
}
