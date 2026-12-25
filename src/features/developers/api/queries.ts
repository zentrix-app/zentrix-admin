import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateKeyBody } from '@/lib/services/partner.types';
import { developerService } from './service';
import type { EndpointInput, UpdateEndpointInput } from './types';

const DELIVERY_PAGE_SIZE = 20;
// Retries run in the background, so an open page follows them
const DELIVERY_REFRESH_MS = 30_000;

export const developerKeys = {
  all: ['developers'] as const,
  tenant: (tenantId: string) => [...developerKeys.all, tenantId] as const,
  apiKeys: (tenantId: string) => [...developerKeys.tenant(tenantId), 'api-keys'] as const,
  endpoints: (tenantId: string) => [...developerKeys.tenant(tenantId), 'endpoints'] as const,
  deliveries: (tenantId: string, endpointId: string | undefined, page: number) =>
    [...developerKeys.tenant(tenantId), 'deliveries', endpointId ?? null, page] as const
};

export function useApiKeys(tenantId: string) {
  return useQuery({
    queryKey: developerKeys.apiKeys(tenantId),
    queryFn: () => developerService.apiKeys(tenantId)
  });
}

export function useWebhookEndpoints(tenantId: string) {
  return useQuery({
    queryKey: developerKeys.endpoints(tenantId),
    queryFn: () => developerService.endpoints(tenantId)
  });
}

export function useWebhookDeliveries(
  tenantId: string,
  endpointId: string | undefined,
  page: number
) {
  return useQuery({
    queryKey: developerKeys.deliveries(tenantId, endpointId, page),
    queryFn: () => developerService.deliveries(tenantId, endpointId, page, DELIVERY_PAGE_SIZE),
    placeholderData: keepPreviousData,
    refetchInterval: DELIVERY_REFRESH_MS
  });
}

// Keys, endpoints and deliveries show each other's state, so any change refreshes all three.
// Some results carry a one-time secret; gcTime 0 drops it from the mutation cache at once.
function useDeveloperMutation<TVars, TResult>(
  tenantId: string,
  mutationFn: (vars: TVars) => Promise<TResult>
) {
  const queryClient = useQueryClient();
  return useMutation({
    gcTime: 0,
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: developerKeys.tenant(tenantId) })
  });
}

export const useCreateKey = (tenantId: string) =>
  useDeveloperMutation(tenantId, (body: CreateKeyBody) =>
    developerService.createKey(tenantId, body)
  );

export const useRevokeKey = (tenantId: string) =>
  useDeveloperMutation(tenantId, (id: string) => developerService.revokeKey(tenantId, id));

export const useCreateEndpoint = (tenantId: string) =>
  useDeveloperMutation(tenantId, (input: EndpointInput) =>
    developerService.createEndpoint(tenantId, input)
  );

export const useUpdateEndpoint = (tenantId: string) =>
  useDeveloperMutation(tenantId, (input: UpdateEndpointInput) =>
    developerService.updateEndpoint(tenantId, input)
  );

export const useDeleteEndpoint = (tenantId: string) =>
  useDeveloperMutation(tenantId, (id: string) => developerService.deleteEndpoint(tenantId, id));

export const useRotateSecret = (tenantId: string) =>
  useDeveloperMutation(tenantId, (id: string) => developerService.rotateSecret(tenantId, id));

export const useTestEndpoint = (tenantId: string) =>
  useDeveloperMutation(tenantId, (id: string) => developerService.testEndpoint(tenantId, id));

export const useRetryDelivery = (tenantId: string) =>
  useDeveloperMutation(tenantId, (id: string) => developerService.retryDelivery(tenantId, id));
