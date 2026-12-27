import { useQuery, useQueryClient } from '@tanstack/react-query';
import { tenantService } from './service';

// Tenant figures move with every trade; refresh in the background
const TENANT_REFRESH_MS = 60_000;

export const tenantKeys = {
  all: ['tenants'] as const,
  list: () => [...tenantKeys.all, 'list'] as const,
  statements: (tenantId: string) => [...tenantKeys.all, 'statements', tenantId] as const,
  brokerTree: (tenantId: string) => [...tenantKeys.all, 'broker-tree', tenantId] as const
};

export function useTenants() {
  return useQuery({
    queryKey: tenantKeys.list(),
    queryFn: () => tenantService.list(),
    refetchInterval: TENANT_REFRESH_MS
  });
}

// Read again right before a save, to notice another admin's change
export function useLatestTenant(tenantId: string) {
  const queryClient = useQueryClient();
  return async () => {
    const tenants = await queryClient.fetchQuery({
      queryKey: tenantKeys.list(),
      queryFn: () => tenantService.list(),
      staleTime: 0
    });
    return tenants.find((t) => t.id === tenantId);
  };
}

// One tenant by code, read from the shared list query
export function useTenant(code: string) {
  const query = useTenants();
  return { ...query, data: query.data?.find((t) => t.code === code) };
}

// Refreshed together with the tenant figures shown beside it
export function useBrokerTree(tenantId: string) {
  return useQuery({
    queryKey: tenantKeys.brokerTree(tenantId),
    queryFn: () => tenantService.brokerTree(tenantId),
    refetchInterval: TENANT_REFRESH_MS
  });
}

export function useTenantStatements(tenantId: string | undefined) {
  return useQuery({
    queryKey: tenantKeys.statements(tenantId ?? ''),
    queryFn: () => tenantService.statements(tenantId ?? ''),
    enabled: !!tenantId
  });
}
