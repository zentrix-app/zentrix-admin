import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  tenantAdminService,
  type CreateTenantBody,
  type UpdateConnectionBody,
  type UpdateTenantBody
} from '@/lib/services/tenant-admin.service';
import { ssoCheckResultOf, toTenantConnection, type TenantConnectionDto } from './connection';
import { tenantKeys } from './queries';

// Secrets pass through these mutations, so nothing stays in the mutation cache
const NO_CACHE = { gcTime: 0 } as const;

const connectionKey = (tenantId: string) => [...tenantKeys.all, 'connection', tenantId] as const;

const connectionQuery = (tenantId: string) => ({
  queryKey: connectionKey(tenantId),
  queryFn: async () => toTenantConnection(await tenantAdminService.connection(tenantId))
});

export function useTenantConnection(tenantId: string, enabled = true) {
  return useQuery({ ...connectionQuery(tenantId), enabled });
}

// Read again right before a save, to notice another admin's change
export function useLatestConnection(tenantId: string) {
  const queryClient = useQueryClient();
  return {
    fetch: () => queryClient.fetchQuery({ ...connectionQuery(tenantId), staleTime: 0 }),
    cached: () => queryClient.getQueryData<TenantConnectionDto>(connectionKey(tenantId))
  };
}

function useTenantMutation<TVars, TResult>(mutationFn: (vars: TVars) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({
    ...NO_CACHE,
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: tenantKeys.all })
  });
}

export const useCreateTenant = () =>
  useTenantMutation((body: CreateTenantBody) => tenantAdminService.create(body));

export const useUpdateTenant = (tenantId: string) =>
  useTenantMutation((body: UpdateTenantBody) => tenantAdminService.update(tenantId, body));

export const useCheckSso = (tenantId: string) =>
  useMutation({
    ...NO_CACHE,
    mutationFn: async () => ssoCheckResultOf((await tenantAdminService.checkSso(tenantId)).result)
  });

export const useUpdateConnection = (tenantId: string) =>
  useTenantMutation((body: UpdateConnectionBody) =>
    tenantAdminService.updateConnection(tenantId, body)
  );

export const useRotateWebhookSecret = (tenantId: string) =>
  useTenantMutation((_: void) => tenantAdminService.rotateWebhookSecret(tenantId));
