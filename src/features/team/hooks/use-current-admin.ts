'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { retryUpTo } from '@/lib/query-retry';
import { teamApi } from '@/lib/services/team.service';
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

  // Takes the tenant UUID, not its code
  const canAccessTenant = React.useCallback(
    (tenantId: string) => hasTenantAccess(admin, tenantId),
    [admin]
  );

  return {
    admin,
    isSuperAdmin: isSuperAdminRole(admin),
    canAccessTenant,
    isLoading,
    isError,
    isFetching,
    error,
    refetch
  };
}
