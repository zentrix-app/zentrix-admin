'use client';

import * as React from 'react';
import { useTenants } from '@/features/tenants/api/queries';

// Tenant code -> display name lookup
export function useTenantNames(): Map<string, string> {
  const { data: tenants = [] } = useTenants();
  return React.useMemo(() => new Map(tenants.map((t) => [t.code, t.name])), [tenants]);
}
