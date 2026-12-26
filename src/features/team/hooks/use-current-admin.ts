'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { retryUpTo } from '@/lib/query-retry';
import { teamApi } from '@/lib/services/team.service';
import { roleCan, type Capability } from '../capabilities';
import { hasTenantAccess, isSuperAdminRole, mapCurrentAdmin } from '../utils/access';

export const CURRENT_ADMIN_KEY = ['admin', 'current'] as const;

const STALE_MS = 60_000;

// Role and tenant scope of the signed-in admin; grants nothing until the backend answers
export function useCurrentAdmin() {
  const {
    data: admin,
    isLoading,
    isError,
    isFetching,
    error,
    refetch
  } = useQuery({
    queryKey: CURRENT_ADMIN_KEY,
    queryFn: async () => mapCurrentAdmin(await teamApi.me()),
    staleTime: STALE_MS,
    retry: retryUpTo(1)
  });

  // Every nav entry, page and action button asks this; pass the tenant UUID when acting on one tenant
  const can = React.useCallback(
    (capability: Capability, tenantId?: string) =>
      roleCan(admin?.role, capability) &&
      (tenantId === undefined || hasTenantAccess(admin, tenantId)),
    [admin]
  );

  return {
    admin,
    can,
    isSuperAdmin: isSuperAdminRole(admin),
    isLoading,
    isError,
    isFetching,
    error,
    refetch
  };
}
