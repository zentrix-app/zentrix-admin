import { useQuery } from '@tanstack/react-query';
import { developerService } from './service';

export const developerKeys = {
  all: ['developers'] as const,
  apiKeys: (code: string) => [...developerKeys.all, 'api-keys', code] as const,
  endpoints: (code: string) => [...developerKeys.all, 'endpoints', code] as const,
  deliveries: (code: string) => [...developerKeys.all, 'deliveries', code] as const,
  secret: (code: string) => [...developerKeys.all, 'secret', code] as const
};

export function useApiKeys(code: string) {
  return useQuery({
    queryKey: developerKeys.apiKeys(code),
    queryFn: () => developerService.apiKeys(code)
  });
}

export function useWebhookEndpoints(code: string) {
  return useQuery({
    queryKey: developerKeys.endpoints(code),
    queryFn: () => developerService.webhookEndpoints(code)
  });
}

export function useWebhookDeliveries(code: string) {
  return useQuery({
    queryKey: developerKeys.deliveries(code),
    queryFn: () => developerService.webhookDeliveries(code)
  });
}

export function useSigningSecret(code: string) {
  return useQuery({
    queryKey: developerKeys.secret(code),
    queryFn: () => developerService.signingSecret(code)
  });
}
